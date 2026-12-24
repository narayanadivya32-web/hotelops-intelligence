package com.hotelops.aiassistant.controller;

import com.hotelops.aiassistant.tools.SystemDataTools;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/ai")
public class AssistantController {

    private final ChatClient chatClient;

    public AssistantController(ChatClient.Builder builder, SystemDataTools tools) {
        this.chatClient = builder
                .defaultSystem(
                        "You are the HotelOps Intelligence Assistant. " +
                                "You help hotel operations administrators understand file processing, " +
                                "completeness, and diagnostics. Answer concisely. Use the available tools " +
                                "to fetch live data before answering questions about uploaded files, " +
                                "data completeness, or processing failures."
                )
                .defaultTools(tools)
                .build();
    }

    @PostMapping("/ask")
    public AskResponse ask(@RequestBody AskRequest request) {
        String answer = chatClient.prompt()
                .user(request.getQuestion())
                .call()
                .content();
        return new AskResponse(answer);
    }

    @PostMapping(value = "/ask-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AskResponse askWithImage(
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "question", required = false) String question) throws Exception {

        String prompt = (question != null && !question.isBlank())
                ? question
                : "Describe this image and relate it to hotel operations data if possible.";

        String answer = chatClient.prompt()
                .user(u -> {
                    try {
                        u.text(prompt)
                                .media(org.springframework.ai.content.Media.builder()
                                        .mimeType(org.springframework.util.MimeTypeUtils.parseMimeType(image.getContentType()))
                                        .data(image.getBytes())
                                        .build());
                    } catch (IOException e) {
                        throw new RuntimeException(e);
                    }
                })
                .call()
                .content();

        return new AskResponse(answer);
    }

    public static class AskRequest {
        private String question;

        public AskRequest() {}

        public AskRequest(String question) {
            this.question = question;
        }

        public String getQuestion() {
            return question;
        }

        public void setQuestion(String question) {
            this.question = question;
        }
    }

    public static class AskResponse {
        private String answer;

        public AskResponse() {}

        public AskResponse(String answer) {
            this.answer = answer;
        }

        public String getAnswer() {
            return answer;
        }

        public void setAnswer(String answer) {
            this.answer = answer;
        }
    }
}