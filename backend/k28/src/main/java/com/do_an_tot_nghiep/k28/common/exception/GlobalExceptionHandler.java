package com.do_an_tot_nghiep.k28.common.exception;

import com.do_an_tot_nghiep.k28.common.web.RequestIdFilter;

import java.util.List;
import java.util.Map;
import tools.jackson.databind.DatabindException;

import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.context.request.async.AsyncRequestNotUsableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingPathVariableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.bind.MissingRequestHeaderException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorResponse> handleApi(ApiException ex) {
        ResponseEntity<ErrorResponse> response = build(ex.getErrorCode(), ex.getMessage(), ex.getField() == null
                ? List.of()
                : List.of(new ErrorResponse.FieldErrorItem(ex.getField(), ex.getMessage())), ex.getDetails());
        if (ex.getRetryAfterSeconds() == null) {
            return response;
        }
        return ResponseEntity.status(response.getStatusCode())
                .header("Retry-After", String.valueOf(ex.getRetryAfterSeconds()))
                .body(response.getBody());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        List<ErrorResponse.FieldErrorItem> fields = ex.getBindingResult().getFieldErrors().stream()
                .map(f -> new ErrorResponse.FieldErrorItem(f.getField(), f.getDefaultMessage()))
                .toList();
        return build(ErrorCode.VALIDATION_FAILED, "Dữ liệu không hợp lệ", fields);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorResponse> handleBadRequest(Exception ex) {
        if (ex instanceof HttpMessageNotReadableException && ex.getCause() instanceof DatabindException mapping) {
            StringBuilder field = new StringBuilder();
            for (var part : mapping.getPath()) {
                if (part.getPropertyName() != null) {
                    if (!field.isEmpty()) {
                        field.append('.');
                    }
                    field.append(part.getPropertyName());
                } else if (part.getIndex() >= 0) {
                    field.append('[').append(part.getIndex()).append(']');
                }
            }
            if (!field.isEmpty()) {
                return build(ErrorCode.VALIDATION_FAILED, "Dữ liệu không hợp lệ",
                        List.of(new ErrorResponse.FieldErrorItem(field.toString(), "Giá trị không hợp lệ")));
            }
        }
        return build(ErrorCode.VALIDATION_FAILED, "Yêu cầu không đúng định dạng", List.of());
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<ErrorResponse> handleMediaType(HttpMediaTypeNotSupportedException ex) {
        return build(ErrorCode.UNSUPPORTED_MEDIA_TYPE, "Định dạng nội dung không được hỗ trợ", List.of());
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<ErrorResponse> handleMethod(HttpRequestMethodNotSupportedException ex) {
        return build(ErrorCode.METHOD_NOT_ALLOWED, "Phương thức không được hỗ trợ", List.of());
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<ErrorResponse> handleNoRoute(Exception ex) {
        return build(ErrorCode.NOT_FOUND, "Không tìm thấy đường dẫn", List.of());
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ResponseEntity<ErrorResponse> handleVersion(OptimisticLockingFailureException ex) {
        return build(ErrorCode.VERSION_CONFLICT, "Dữ liệu đã bị thay đổi, vui lòng tải lại", List.of());
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ErrorResponse> handleDenied(AccessDeniedException ex) {
        return build(ErrorCode.FORBIDDEN, "Bạn không có quyền thực hiện thao tác này", List.of());
    }

    @ExceptionHandler(AsyncRequestNotUsableException.class)
    void handleClientDisconnected(AsyncRequestNotUsableException ex) {
        log.debug("Client disconnected: {}", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> handleUnexpected(Exception ex) {
        log.error("Unhandled error", ex);
        return build(ErrorCode.INTERNAL_ERROR, "Hệ thống đang gặp sự cố, vui lòng thử lại sau", List.of());
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    ResponseEntity<ErrorResponse> handleMissingParameter(MissingServletRequestParameterException ex) {
        String message = "Thiếu tham số bắt buộc";
        return build(ErrorCode.VALIDATION_FAILED, message,
                List.of(new ErrorResponse.FieldErrorItem(ex.getParameterName(), message)));
    }

    @ExceptionHandler(MissingPathVariableException.class)
    ResponseEntity<ErrorResponse> handleMissingPathVariable(MissingPathVariableException ex) {
        if (!ex.isMissingAfterConversion()) {
            return handleUnexpected(ex);
        }
        String message = "Giá trị tham số đường dẫn không hợp lệ";
        return build(ErrorCode.VALIDATION_FAILED, message,
                List.of(new ErrorResponse.FieldErrorItem(ex.getVariableName(), message)));
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    ResponseEntity<ErrorResponse> handleMissingHeader(MissingRequestHeaderException ex) {
        return build(ErrorCode.VALIDATION_FAILED, "Thiếu header bắt buộc",
                List.of(new ErrorResponse.FieldErrorItem(ex.getHeaderName(), "Header bắt buộc")));
    }

    @ExceptionHandler({MissingServletRequestPartException.class, MaxUploadSizeExceededException.class})
    ResponseEntity<ErrorResponse> handleMultipart(Exception ex) {
        return build(ErrorCode.VALIDATION_FAILED, "Thiếu phần bắt buộc hoặc tệp vượt giới hạn 1 MB",
                List.of(new ErrorResponse.FieldErrorItem("file", "Kiểm tra tệp và các phần của yêu cầu")));
    }

    private ResponseEntity<ErrorResponse> build(ErrorCode code, String message,
                                                List<ErrorResponse.FieldErrorItem> fields) {
        return build(code, message, fields, null);
    }

    private ResponseEntity<ErrorResponse> build(ErrorCode code, String message,
                                                List<ErrorResponse.FieldErrorItem> fields, Map<String, Object> details) {
        ErrorResponse body = new ErrorResponse(code.name(), message, fields, MDC.get(RequestIdFilter.MDC_KEY), details);
        return ResponseEntity.status(code.getStatus()).body(body);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ErrorResponse> handleIntegrity(DataIntegrityViolationException ex) {
        if (mentionsConstraint(ex, "uk_huy_hieu_ma") || mentionsConstraint(ex, "uk_thu_thach_ma")) {
            return build(ErrorCode.CONFLICT, "Mã đã tồn tại",
                    List.of(new ErrorResponse.FieldErrorItem("ma", "Mã đã tồn tại")));
        }
        if (mentionsConstraint(ex, "uk_chu_de_ten")) {
            return build(
                    ErrorCode.CONFLICT,
                    "Tên chủ đề đã tồn tại",
                    List.of(new ErrorResponse.FieldErrorItem(
                            "ten", "Tên chủ đề đã tồn tại"
                    ))
            );
        }
        if (mentionsConstraint(ex, "fk_bo_the_chu_de")
                || mentionsConstraint(ex, "fk_chu_de_yeu_thich_chu_de")) {
            return build(
                    ErrorCode.CONFLICT,
                    "Liên kết chủ đề đã thay đổi hoặc chủ đề đang được sử dụng",
                    List.of()
            );
        }

        if (mentionsConstraint(ex, "uk_nhan_ten")) {
            return build(
                    ErrorCode.CONFLICT,
                    "Tên nhãn đã tồn tại",
                    List.of(new ErrorResponse.FieldErrorItem(
                            "ten", "Tên nhãn đã tồn tại"
                    ))
            );
        }
        if (mentionsConstraint(ex, "uk_tien_do_the_nguoi_the_chieu")) {
            return build(
                    ErrorCode.VERSION_CONFLICT,
                    "Tiến độ thẻ vừa được cập nhật ở nơi khác, vui lòng tải lại",
                    List.of()
            );
        }
        if (mentionsConstraint(ex, "fk_the_nhan_nhan")) {
            return build(
                    ErrorCode.CONFLICT,
                    "Liên kết nhãn đã thay đổi hoặc nhãn đang được sử dụng",
                    List.of()
            );
        }
        if (mentionsConstraint(ex, "uk_lan_lam_bai_nguoi_submit")
                || mentionsConstraint(ex, "uk_lan_lam_bai_bai")) {
            return build(
                    ErrorCode.CONFLICT,
                    "Bài này vừa được nộp ở nơi khác. Mở lại bài để xem kết quả.",
                    List.of()
            );
        }
        return handleUnexpected(ex);
    }

    private boolean mentionsConstraint(Throwable error, String name) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause.getMessage() != null && cause.getMessage().contains(name)) {
                return true;
            }
        }
        return false;
    }
}
