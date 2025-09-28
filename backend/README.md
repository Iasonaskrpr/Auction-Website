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
5. **Seed the DB**
```bash
npm run seed
```

6. **Start the application**
```bash
npm run start:dev
```

**Optional:** You can run ```bash npm clear``` to clear the database and the run seed again to have a clean DB

**Tip:** Make sure you have both **Docker** and **Node.js / npm** installed on your system before running these commands.

**Warning:** Make sure you install the certificate in your device under Trusted Root Certification Authorities. The SSL key is self-signed and your browser will say it is not trusted otherwise.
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
    - `https://localhost:3333/api/auction/Bids/:auctionId`          ✅
    - `https://localhost:3333/api/auction/bookmarks`                ✅
- #### PATCH
    - `https://localhost:3333/api/auction/start`                    ✅
    - `https://localhost:3333/api/auction/edit`                     ✅
    - `https://localhost:3333/api/auction/bidOnAuction/:auctionId`  ✅
- #### POST
    - `https://localhost:3333/api/auction/search`                   ✅
    - `https://localhost:3333/api/auction/create`                   ✅
    - `https://localhost:3333/api/auction/bookmark/:auctionId`      ✅
- #### DELETE
    - `https://localhost:3333/api/auction/delete`                   ✅
    - `https://localhost:3333/api/auction/bookmark/:auctionId`      ✅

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
    - `https://localhost:3333/api/messages/GetIncoming`             ✅
    - `https://localhost:3333/api/messages/GetOutgoing`             ✅
    - `https://localhost:3333/api/messages/GetMessage/:messageId`   ✅
- #### POST
    - `https://localhost:3333/api/messages/SendMessage`             ✅

### Ratings: 
- #### POST
    - `https://localhost:3333/api/rating/GiveBuyerRating`    ✅
    - `https://localhost:3333/api/rating/GiveSellerRating`   ✅
### Me: 
- #### GET
    - `https://localhost:3333/api/me/myInfo`         ✅
    - `https://localhost:3333/api/me/myAuctions`     ✅
    - `https://localhost:3333/api/me/recomendations` ✅
### User: 
- #### GET
    - `https://localhost:3333/api/user/:username`                   ✅
    - `https://localhost:3333/api/user/auctions/:username`          ✅
    - `https://localhost:3333/api/user/ratings/seller/:username`    ✅
    - `https://localhost:3333/api/user/ratings/buyer/:username`     ✅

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

- DTOs: 
    All data sent to the backend is encapsulated in a data transfer object to make sure no malicious data passes through. Also, all data sent must fit a criteria to prevent api calls made to extract data from the database. This ensures requests are handled in a safe manner and no SQL injections or other harmful attacks can occur.
    
### Database

We use a docker container that runs the database with Postgres, we used docker to make the database more portable and easier to get up and running. For the database we use Postgres since it offers everything we need for this project. To communicate with the DB we use Prisma, it was very easy to use and sped up the development of this project massively, while also providing us with everything we need to implement this project while making no comprimises. I created a seed that populates the DB with auctions and users. I used some of the data provided in the eBay dataset. This is to ensure that the DB is not empty and that the recomender can train correctly.



### Authentication

For authentication we utilized Json web tokens, which we send to the backend through cookies.We use two types of tokens:

- Access Token:
    Is active for 15 minutes. The access token provided access to a user to his account. Expires quickly to eliminate the possibility of a malicious user having unauthirized access for too long if they get their hands on it.

- Refresh Token:
    Is active for one week, and is hashed in the db as well. Used to get a new access token automatically without needing the user to sign in every 15 minutes.

One challenge that emerged the need for storing web tokens. We needed to store the tokens somewhere, otherwise the user would need to sign in again every time they entered a new page, which was not ideal and definately not a good user experience. We decided to store both the refresh token and access token in cookies, ensuring they are stored safely and they are not exposed while communicating with the backend.

### Roles
I split the users into two main categories:

- ADMIN:
    The admin can verify new users, edit user info, delete users and download all auctions in XML format as specified in the eBay DTD. The admin sees all users in a dedicated admin page. They cannot sell or buy items in auctions.

- USER:
    Users chose if they want to be a seller or a buyer, they can change at any time by pressing the dedicated button in the website. We decided to let users chose what they want to be while using the site so they can have one account with which they can buy and sell. As sellers they can create and start their auctions, message and rate buyers of their products and edit their auctions. Buyers can, also, message and rate sellers of products they have bought, search and bid on auctions and bookmark them and view their recomendations. More information about how recomendations are made [here](#recommendations). 

### Auction
An auction can be started by the seller any time they want. They can edit or delete the auction before it starts or before the first bid is made. After an auction ends and there is a winner, the seller and the buyer can message each other. Messages work like e-mails, they are kept in the database and you see all messages when you enter the page. After the auction end the seller can rate the buyer and vice-versa. To handle auction end and enable messaging I have a scheduler which is set to do a task when the auction runs out. When the auction ends the scheduler assigns a winner and allows them to message and rate each other. If a bid is made when the auction has less than a minute left, the timer is reset to one minute left. This is to make sure no user can "Snipe" the item and not allow another buyer to bid again. When the buy-now clause is met, then the auction ends immediately and the scheduler task runs.


### Recommendations

The recommendation model is trained using **Stochastic Gradient Descent (SGD)**.  

The biggest challenge in building the model was handling the **multiple interest signals** that a user can have, and determining how to account for older signals. To address this, I assigned **weights** to each signal representing the level of user interest:

- **50%** – rating on the seller of an auction the user won.
- **30%** – the bid the user made in the auction, divided by the maximum bid; a higher bid indicates higher interest.  
- **15%** – if the user has bookmarked the auction.  
- **5%** – if the user has visited the auction.  

All of these values **decay** over time according to the formula:  

Decayed value formula:

`decayed_value = e^{-β n}`

where:

- β = 0.02 (moderately slow decay)
- n = number of tracking events after the one being observed

The decay ensures that recommendations are based on **recent interests**. For example, a user might not be interested in products similar to something they bought two years ago. This approach keeps recommendations **up-to-date** and relevant. Also if the user bought a product and did not rate it, a rating of 3 is assumed. This was done because not rating doesnt translate to disinterest or high interest. We felt 3 was a nice middle ground so low and high ratings have more of an impact. If a user has less than 10 tracking events, the average top-10 recomendations are assigned, since the user has not used the platform enough. The recomendation model is set to run every 12 hours. This means that the model gets better as more users come in, and that the recomendations are not stale for more than half a day. The recomendations are stored inside the DB after they are calculated.