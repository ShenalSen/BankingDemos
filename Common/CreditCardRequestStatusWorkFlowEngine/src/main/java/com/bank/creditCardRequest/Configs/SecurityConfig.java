//package com.bank.creditCardRequest.Configs;
//
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.core.userdetails.User;
//import org.springframework.security.core.userdetails.UserDetailsService;
//import org.springframework.security.provisioning.InMemoryUserDetailsManager;
//
//@Configuration
//public class SecurityConfig {
//    @Bean
//    public UserDetailsService userDetailsService() {
//        // Create a simple in-memory user (username: user, password: password)
//        return new InMemoryUserDetailsManager(
//                User.withUsername("user")
//                        .password("{noop}password") // {noop} means no encoding
//                        .roles("USER")
//                        .build()
//        );
//    }
//}
