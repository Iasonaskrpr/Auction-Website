# Auction Website Backend

## ⚙️ How to run 
1. **Install dependencies**
```bash
npm install
```


2. **Start the database using Docker**
```bash
docker compose up -d
```


3. **Generate the Prisma Schema**
```bash
npx prisma generate
```

4. **Start the application**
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
    - `https://localhost:3333/api/admin/users`
    - `https://localhost:3333/api/admin/getUnverifiedUsers`
    - `https://localhost:3333/api/admin/downloadAuction`
- #### PATCH
    - `https://localhost:3333/api/admin/makeAdmin`
    - `https://localhost:3333/api/admin/approveUser`
    - `https://localhost:3333/api/admin/approveAll`
    - `https://localhost:3333/api/admin/confirmPwdChange`
    - `https://localhost:3333/api/admin/editUser`
- #### DELETE
    - `https://localhost:3333/api/admin/delete`

### Auction: 
- #### GET
    - `https://localhost:3333/api/auction/getAuction/:auctionId`
    - `https://localhost:3333/api/auction/search`
    - `https://localhost:3333/api/auction/getLastBid/:auctionId`
    - `https://localhost:3333/api/auction/Bids/:auctionId`
- #### PATCH
    - `https://localhost:3333/api/auction/start`
    - `https://localhost:3333/api/auction/edit`
    - `https://localhost:3333/api/auction/bidOnAuction/:auctionId`
- #### POST
    - `https://localhost:3333/api/auction/create`

### Auth: 
- #### POST
    - `https://localhost:3333/api/auth/local/signin`
    - `https://localhost:3333/api/auth/local/signup`
    - `https://localhost:3333/api/auth/local/logout`
    - `https://localhost:3333/api/auth/local/refresh`
- #### PATCH
    - `https://localhost:3333/api/auth/local/forgot`

### OTHER
Still need rating system, user profile to check bids, tracking user algorithm etc.

## 🛠️ Implementation (WILL BE ADDED LATER)