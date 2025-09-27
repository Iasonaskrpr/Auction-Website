# Auction Website Backend

## ⚙️ How to run 

1. **Create .env file and paste the contents of the env_save file in it**

2. **Install dependencies with:**
```bash
npm install
```


3. **Start the database using Docker:**
```bash
docker compose up -d
```


4. **Generate the Prisma Schema**
```bash
npx prisma generate
```

5. **Start the application**
```bash
npm run start:dev
```

**Tip:** Make sure you have both **Docker** and **Node.js / npm** installed on your system before running these commands.

## 👷 API Routes 

**Notes:** 
- All API routes start with the **/api/** prefix
- The backend runs on port **3333**
- Detailed explanation of each route function in the code comments
### Admin: 
- #### GET
    - `https://localhost:3333/api/admin/users`              ✅
    - `https://localhost:3333/api/admin/users/:username`    ✅
    - `https://localhost:3333/api/admin/getUnverifiedUsers` ✅
    - `https://localhost:3333/api/admin/downloadAuctions`   ✅
- #### PATCH
    - `https://localhost:3333/api/admin/approveUser`        ✅
    - `https://localhost:3333/api/admin/approveAll`         ✅
    - `https://localhost:3333/api/admin/editUser`           ✅
- #### DELETE
    - `https://localhost:3333/api/admin/delete`             ✅

### Auction: 
- #### GET
    - `https://localhost:3333/api/auction/getAuction/:auctionId`    ✅
    - `https://localhost:3333/api/auction/getLastBid/:auctionId`
    - `https://localhost:3333/api/auction/Bids/:auctionId`          ✅
    - `https://localhost:3333/api/auction/bookmarks`
- #### PATCH
    - `https://localhost:3333/api/auction/start`                    ✅
    - `https://localhost:3333/api/auction/edit`                     ✅
    - `https://localhost:3333/api/auction/bidOnAuction/:auctionId`  ✅
- #### POST
    - `https://localhost:3333/api/auction/search`                   ✅
    - `https://localhost:3333/api/auction/create`                   ✅
    - `https://localhost:3333/api/auction/bookmark/:auctionId`
- #### DELETE
    - `https://localhost:3333/api/auction/delete`                   ✅
    - `https://localhost:3333/api/auction/bookmark/:auctionId`       

### Auth: 
- #### POST
    - `https://localhost:3333/api/auth/local/signin` ✅
    - `https://localhost:3333/api/auth/local/signup` ✅
    - `https://localhost:3333/api/auth/local/logout` ✅
    - `https://localhost:3333/api/auth/local/refresh`✅
- #### PATCH
    - `https://localhost:3333/api/auth/local/forgot` ✅

### Messages: 
- #### GET
    - `https://localhost:3333/api/messages/GetIncoming`
    - `https://localhost:3333/api/messages/GetOutgoing`
    - `https://localhost:3333/api/messages/GetMessage/:messageId`
- #### POST
    - `https://localhost:3333/api/messages/SendMessage`

### Ratings: 
- #### POST
    - `https://localhost:3333/api/rating/GiveBuyerRating/:auctionId`
    - `https://localhost:3333/api/rating/GiveSellerRating/:auctionId`
### Me: 
- #### GET
    - `https://localhost:3333/api/me/myInfo`     ✅
    - `https://localhost:3333/api/me/myAuctions` ✅
### User: 
- #### GET
    - `https://localhost:3333/api/user/:username`
    - `https://localhost:3333/api/user/auctions/:username`
    - `https://localhost:3333/api/user/ratings/seller/:username`
    - `https://localhost:3333/api/user/ratings/buyer/:username`
    - `https://localhost:3333/api/user/ratings/recomendations`

### OTHER
Still need rating system, user profile to check bids, tracking user algorithm etc.

## 🛠️ Implementation 

### Framework

This project was developed using NestJS, a framework built on express and offered everything we needed to build a RESTful API for the front-end, while also providing a lot of features without us needing to program the explicitly. This allowed us to focus on implementing more features and making the website better for the user.

### Website security

Even though this website is not intended for real world use, I still wanted to make it as secure as possible I used the following principles to keep it secure:

- RBAC: 
    I split users into two main roles: Admin and user. More details about what each role does is [here](#roles)

- Rate limiter:
    I set a limiter on the amount of requests one user can make per minute. This is to prevent malicious users to perform DOS attacks, and also to stop users from being able to brute force a user password.

- JWT: 
    JSON web tokens have a secret that needs to be verified, so users can't send malicious requests. This secret is kept in the .env file for security.
    
### Database

We use a docker container that runs the database with Postgres, we used docker to make the database more portable and easier to get up and running. For the database we use Postgres since it offers everything we need for this project. To communicate with the DB we use Prisma, it was very easy to use and sped up the development of this project massively, while also providing us with everything we need to implement this project while making no comprimises.

### Authentication

For authentication we utilized Json web tokens, which we send to the backend through cookies.We use two types of tokens:

- Access Token:
    Is active for 15 minutes. The access token provided access to a user to his account. Expires quickly to eliminate the possibility of a malicious user having unauthirized access for too long if they get their hands on it.

- Refresh Token:
    Is active for one week, and is hashed in the db as well. Used to get a new access token automatically without needing the user to sign in every 15 minutes.

One challenge that emerged the need for storing web tokens. We needed to store the tokens somewhere, otherwise the user would need to sign in again every time they entered a new page, which was not ideal and definately not a good user experience. We decided to store both the refresh token and access token in cookies, ensuring they are stored safely and they are not exposed while communicating with the backend.

### Roles