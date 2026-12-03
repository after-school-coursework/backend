# After School Classes - Express.js Back-End

REST API for the after school classes app (CST3144 coursework).
Built with Node.js, Express.js and MongoDB Atlas (native driver).

## Links
- Vue.js App GitHub repository: https://github.com/after-school-coursework/Frontend
- Vue.js App GitHub Pages:  https://after-school-coursework.github.io/Frontend/
- Express.js App GitHub repository: https://github.com/after-school-coursework/backend
- Render route that returns all lessons: (add link, e.g. https://M01044942-after-school.onrender.com/lessons)

## Routes
| Method | Route | What it does |
|---|---|---|
| GET | /lessons | Returns all lessons |
| GET | /search?q=text | Searches lessons by topic, location, price or space |
| POST | /orders | Saves a new order |
| PUT | /lessons/:id | Updates any field of a lesson |
| GET | /enrolment/:lessonid | Number of spaces already bought for a lesson |
| GET | /teachers | Returns all teachers |
| GET | /teachers/:id/lessons | Returns the lessons taught by one teacher |
| GET | `/images/<file>` | Returns a lesson image (404 if missing) |

## Run locally
1. `npm install`
2. Create a `.env` file with `MONGODB_URI=your connection string`
3. `npm start` (runs on port 3000)