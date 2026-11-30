Task ID/Title: AI used as a Teaching Assistant: US-01, US-02

Purpose of AI:

I used AI (ChatGPT 6 Astra) as a teaching tool to learn how secure registration, login, authentication, and session management work.

Chat Conversation History Link:
https://chatgpt.com/share/6b0dcc5f-e154-83ea-beb7-3e6840e910c5

AI-Suggested Content:
ChatGPT explained how an authentication service checks login details and manages passwords. It taught me the difference between an access token and a refresh token, why sessions expire, and how session renewal works. It also explained how protected routes check who is logged in and why logging out should clear the saved login information and end session renewal.

Validation:
I tested what it taught me with automated tests using simulated Supabase data. These covered registration validation, incorrect login details, session renewal, logout, and access restrictions.

Decision:
Used the explanations on how registration, login, and session management connect. I implemented the logic it taught me and I believe it is working fine. I can verify that the information is correct by cross-comparing it with youtube tutorials and online guids.

Reflection:
I learned that logging in involves more than checking an email and password. The application also needs to identify the user during later requests and handle expired sessions. AI helped explain these steps in simple words.

Responsible person: Amer Abou Ahmad