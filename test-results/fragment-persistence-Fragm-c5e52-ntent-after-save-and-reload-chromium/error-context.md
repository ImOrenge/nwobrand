# Page snapshot

```yaml
- generic [ref=e1]:
  - main [ref=e2]:
    - generic [ref=e3]:
      - generic [ref=e6]: "Access Level: Guest"
      - generic [ref=e7]:
        - generic [ref=e8]:
          - link "[ LOGIN ]" [ref=e9] [cursor=pointer]:
            - /url: /login
          - link "[ REGISTER ]" [ref=e10] [cursor=pointer]:
            - /url: /signup
        - generic [ref=e12]: SECURE_V4.2
    - generic [ref=e16]:
      - generic [ref=e21]:
        - heading "System Access" [level=2] [ref=e22]
        - paragraph [ref=e23]: Provide credentials to proceed.
      - generic [ref=e24]:
        - generic [ref=e25]:
          - generic [ref=e26]:
            - generic [ref=e27]: Email
            - textbox [active] [ref=e28]: admin@
          - generic [ref=e29]:
            - generic [ref=e30]: Password
            - textbox [ref=e31]
        - button "Execute Login" [ref=e33] [cursor=pointer]
      - generic [ref=e34]:
        - generic [ref=e35]: OR_CONNECT_WITH
        - generic [ref=e36]:
          - button "GITHUB" [ref=e37] [cursor=pointer]
          - button "GOOGLE" [ref=e38] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=e44] [cursor=pointer]:
    - img [ref=e45]
  - alert [ref=e48]
```