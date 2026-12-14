package com.homefinds.security;

import java.security.Principal;

public record AuthenticatedUser(
        String id,
        String email,
        String name,
        String role
) implements Principal {
    @Override
    public String getName() {
        return id;
    }
}
