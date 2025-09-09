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


## 🛠️ Implementation (WILL BE ADDED LATER)