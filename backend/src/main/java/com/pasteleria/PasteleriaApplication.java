package com.pasteleria;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PasteleriaApplication {

    public static void main(String[] args) {
        SpringApplication.run(PasteleriaApplication.class, args);
        System.out.println("============================================");
        System.out.println("  Pastelería API  →  http://localhost:8081");
        System.out.println("  H2 Console      →  http://localhost:8081/h2-console");
        System.out.println("============================================");
    }
}
