package com.do_an_tot_nghiep.k28.speaking.client;

public record TtsResult(byte[] noiDung, String mimeType, boolean moPhong) {

    public static boolean laMp3(byte[] audio) {
        if (audio == null || audio.length < 4) {
            return false;
        }
        boolean id3 = audio[0] == 'I' && audio[1] == 'D' && audio[2] == '3';
        boolean frame = (audio[0] & 0xFF) == 0xFF && (audio[1] & 0xE0) == 0xE0;
        return id3 || frame;
    }
}
