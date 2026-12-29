package com.civiclens.service;

import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

@Service
public class AiClassificationService {

    public String classifyIssue(String description) {

        HttpURLConnection connection = null;

        try {
            URL url = new URL("http://127.0.0.1:8000/api/ai/classify");

            connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("POST");
            connection.setRequestProperty(
                    "Content-Type", "application/json; charset=UTF-8"
            );
            connection.setRequestProperty("Accept", "application/json");
            connection.setDoOutput(true);

            String escapedDescription = description
                    .replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r");

            String jsonRequest = "{\"description\":\""
                    + escapedDescription + "\"}";

            try (OutputStream output = connection.getOutputStream()) {
                output.write(jsonRequest.getBytes(StandardCharsets.UTF_8));
            }

            int statusCode = connection.getResponseCode();

            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(
                            statusCode >= 400
                                    ? connection.getErrorStream()
                                    : connection.getInputStream(),
                            StandardCharsets.UTF_8
                    ))) {

                String response = reader.lines()
                        .collect(Collectors.joining("\n"));

                if (statusCode >= 400) {
                    throw new RuntimeException(
                            "Python AI returned HTTP " + statusCode
                                    + ": " + response
                    );
                }

                return response;
            }

        } catch (Exception error) {
            throw new RuntimeException(
                    "Failed to communicate with Python AI: "
                            + error.getMessage(),
                    error
            );

        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }
}