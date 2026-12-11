package com.do_an_tot_nghiep.k28.common.realtime;

import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1")
public class EventStreamController {

    private final RealtimeHub hub;
    private final CurrentUser currentUser;

    @GetMapping(value = "/events/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(HttpServletResponse response) {
        headers(response);
        return hub.open(currentUser.get());
    }

    @GetMapping(value = "/admin/events/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter adminStream(HttpServletRequest request, HttpServletResponse response) {
        var user = currentUser.get();
        var session = request.getSession(false);
        if (session == null || !hub.adminAuthorized(user.id(), session.getId())) {
            throw new ApiException(ErrorCode.FORBIDDEN, "Bạn không có quyền mở luồng quản trị");
        }
        headers(response);
        return hub.openAdmin(user, session.getId());
    }

    private void headers(HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-cache, no-transform");
        response.setHeader("X-Accel-Buffering", "no");
    }
}
