package com.jobportal.model;

public class User {
    private int userId;
    private String name;
    private String email;
    private String password;
    private String role;

    public User() {}

    public User(int userId, String name, String email, String password, String role) {
        this.userId   = userId;
        this.name     = name;
        this.email    = email;
        this.password = password;
        this.role     = role;
    }

    public int    getUserId()            { return userId; }
    public void   setUserId(int id)      { this.userId = id; }
    public String getName()              { return name; }
    public void   setName(String name)   { this.name = name; }
    public String getEmail()             { return email; }
    public void   setEmail(String email) { this.email = email; }
    public String getPassword()          { return password; }
    public void   setPassword(String pw) { this.password = pw; }
    public String getRole()              { return role; }
    public void   setRole(String role)   { this.role = role; }
}
