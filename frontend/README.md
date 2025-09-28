# Auction Website Frontend

Kalafatsis Kyriakos         sdi2200058

Karaprodromidhs Iasonas     sdi2200064

## ⚙️ How to run 

1. **Install dependencies with:**
```bash
npm install
```

2. **Start the application**
```bash
npm run dev
```

## 🛠️ Implementation 

The website was built using next.js, a tool very useful as it connects very well with our backend, and works with the same coding language and structure.

### API Calls
Since the backend was completed seperately, the api calls needed to be implemented again in the frontend, using the known api routes. The file apiClient.ts has all of the functions that connect the frontend to the backend (except the auth functions, which exist in the app/page.tsx file). The functions are asynchronous and use the fetch tools of react, however due to the existence of access and refresh tokens a new function was needed to address the problem of the dissapearing access token. The **fetchWithAuth** function checks for the access token and if it is not found it creates a new one, as long as the refresh token is still valid.

### Middleware and Access
Even though the application is completely protected from the backend, we wanted to restrict the user's control over the application as much as we could. That's why the middleware protects certain routes from being entered, depending on the authentication of the user etc. The guests are allowed only in certain parts of the application, and cannot interact as an authenticated user. It is very important to note again that even if the user bypasses the security checks, they will still fail to make the api calls, due to the backend protection.

### Styles 
To accelerate the development of the application tailwind was used, since it provides incredible results with 1/10 of the code that raw css would require. TailWind is a framework used almost always with next.js and many other frameworks, and provides styles from classNames of html components.


### Structure. 
Due to next.js, the structure of the application is trivial to set up. Routes are folders, and we also use many dynamic routes for user and auction interfaces. The components folder contains some multi-use components or just parts of the code that we thought would be better treated seperately.

### Notes: 
-   For the maps we used *leaflet* from react. While it provided great results, sometimes it lagged when opening our application, so it might cause some errors (hopefully not, since it only produces errors when the code was changed). If so, a simple refresh will fix the problem.
-   The app runs in dev mode, since run build causes multiple issues and is very strict. However, this should not be a problem ,as the website is not used in production.
