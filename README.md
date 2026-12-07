<div align="center">

# ♣ Password History Tracker

**Stops people from "changing" their password to `Password2!` after `Password1!`.**

Built at a Major League Hacking (MLH) hackathon.

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![bcrypt](https://img.shields.io/badge/Hashing-bcrypt-6B4FBB?style=flat-square)

</div>

---

## The problem

Most password policies only check that a new password isn't *identical* to an old one, so people bump a digit and move on. This app keeps each user's password history and measures **how different** a new password really is.

## How it works

1. **Log in.** Credentials are checked against a **bcrypt** hash, and the server issues a **JWT** that expires after one hour.
2. **Change password.** The server verifies the token and the current password, then compares the new password to every previous one using **Levenshtein edit distance**.
3. **Reject near-repeats.** If the new password is within the similarity threshold of any old one, it's rejected with a clear message. Otherwise it's hashed and saved, and the history grows.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Express API
    participant DB as MongoDB
    U->>S: POST /login (username, password)
    S->>DB: find user
    S-->>U: JWT (1h)
    U->>S: POST /change-password (token, current, new)
    S->>S: verify JWT + bcrypt.compare(current)
    S->>DB: load password history
    S->>S: Levenshtein(new, each old) ≥ threshold?
    S->>DB: save bcrypt(new) + update history
    S-->>U: ✅ changed / ❌ too similar
```

## Run it

```bash
git clone https://github.com/YashPatel2008/PasswordHistoryTracker.git
cd PasswordHistoryTracker
npm install
cp .env.example .env     # set MONGO_URI and a long random JWT_SECRET
node server.js           # http://localhost:5000
```

## Known limitations and next steps

- To compare edit distance, this hackathon version stores previous passwords in plaintext. A production version should compare at change time against **encrypted** history, or use fuzzy hashing, so plaintext is never stored.
- Add rate limiting on `/login` and a strength meter in the UI.

---

<sub>Built by <a href="https://yashpatel2008.github.io">Yash Patel</a> · CS + BBA @ University of Waterloo</sub>
