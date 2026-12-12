# Guided Worksheet 4 (Finals): Answers

## Step 1 Quick question
**What will mongoose, joi, and dotenv each do in your application?**

- **mongoose** connects Express to MongoDB and lets us define the Student schema and model, so we can create, read, update and delete student documents.
- **joi** checks the data in `req.body` before it reaches the database and returns a 400 error if the data is invalid.
- **dotenv** loads values from the `.env` file (such as `MONGO_URI` and `PORT`) into `process.env`, so secrets stay out of the source code.

## Step 5 Question
**Why do we keep both Joi validation and Mongoose constraints?**

Joi checks the request at the edge of the application, before any database work happens, and gives clear 400 errors to the client. Mongoose constraints protect the data at the model level, so rules still apply to anything that reaches the model, such as other code paths or update operations, and the unique index is enforced by MongoDB itself. Two layers means invalid data is rejected early and also cannot be saved by mistake.

## Guide Questions

**1. Why does a JavaScript array lose data when the server restarts, while MongoDB records remain?**
An array lives in the server's memory (RAM), which is cleared when the Node process stops. MongoDB stores its records on disk in a separate database server, so the data stays saved even when the Express server restarts.

**2. What are the different roles of MongoDB, Mongoose, and Joi?**
MongoDB is the database that stores the data. Mongoose is the library that connects Node.js to MongoDB and defines the schema and model. Joi validates incoming request data before it is processed.

**3. What do `required`, `trim`, `lowercase`, and `timestamps` do? Why is `unique` different from a validator?**
`required` means the field must have a value. `trim` removes spaces at the start and end of a string. `lowercase` stores the email in lowercase. `timestamps` automatically adds and maintains `createdAt` and `updatedAt`. `unique` is not a validator: it asks MongoDB to create a unique index, so the duplicate is detected by the database when saving (error code 11000), not by Mongoose validation.

**4. Why should the application wait for `connectDB()` before `app.listen()`? What does `process.exit(1)` communicate?**
If the server starts before the database is connected, requests could arrive while there is no database and fail. Waiting makes sure the app only accepts requests when it can actually save data. `process.exit(1)` stops the program with a non-zero code, which tells the system that the startup failed.

**5. Why do controllers use `await` and `try...catch` for database operations?**
Database operations are asynchronous and return promises. `await` waits for the result before continuing, and `try...catch` catches errors (such as duplicates or validation errors) so the controller can send a proper response instead of leaving the request hanging.

**6. How do `find()` and `findById()` differ?**
`find()` returns an array of all documents that match a filter (all students if no filter is given). `findById()` returns one document that matches a specific `_id`, or `null` if there is none.

**7. Why are `new: true` and `runValidators: true` used during an update?**
`new: true` makes `findByIdAndUpdate` return the updated document instead of the old one. `runValidators: true` makes Mongoose apply the schema rules (such as min and max year) to the updated fields, because update operations skip validators by default.

**8. What is the difference between 400, 404, 409, and 500 in this API?**
400 Bad Request means the client sent invalid data (failed Joi validation or a malformed ID). 404 Not Found means the request was valid but the student does not exist. 409 Conflict means the data conflicts with an existing record, such as a duplicate email or studentId. 500 means an unexpected server error.

**9. How does the order of `/students/view` and the `/students` router affect routing?**
Express checks routes in the order they are declared. If the `/students` router comes first, `/students/view` matches `/:id` with `id = "view"`, and the ID check returns 400. Placing `/students/view` above the router lets it handle the request first.

**10. Trace a valid POST request.**
The HTTP client sends `POST /students` with a JSON body. The logger runs, `express.json()` parses the body into `req.body`, and the auth middleware checks the token. The router calls `validateStudent`, where Joi validates the body and replaces `req.body` with the cleaned values. Then `createStudent` calls `Student.create(req.body)`, Mongoose applies the schema rules, and MongoDB saves the document with an `_id` and timestamps. The controller then returns a 201 response with the created student.

## Debugging Exercise
```js
const createStudent = async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json(student);
};
```
**What is missing?** There is no `try...catch`, so when `Student.create` rejects (duplicate email, validation error, or database problem) nothing sends a response. In Express 4, an async handler's rejection is not passed to the error handler, so the request hangs and may cause an unhandled rejection. Express 5 forwards rejected promises to the error handler, but behaviour depends on the Express version, so this worksheet uses explicit `try...catch` to control the response itself.

**Corrected controller:**
```js
const createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    return res.status(201).json({
      message: 'Student created successfully', student
    });
  } catch (error) {
    return handleError(res, error);
  }
};
```
`handleError` returns 409 for duplicates (code 11000), 400 for Mongoose validation errors, and 500 for everything else.

## Compare the Validation Layers

| Aspect | Joi | Mongoose |
|---|---|---|
| Where it is applied | In the middleware, on `req.body` before the controller | In the schema/model, when saving to the database |
| Main purpose | Reject bad requests early and give clear error messages | Make sure only valid data is stored in MongoDB |
| When it executes | Before the controller runs | When the model saves or updates (`create`, `runValidators`) |
| One example rule | `year: Joi.number().integer().min(1).max(5).required()` | `year: { type: Number, min: 1, max: 5 }` |

## Final Challenge: Test Results

| Test | Expected | Result |
|---|---|---|
| Missing `studentId` | 400 | 400 |
| Duplicate `studentId` | 409 | 409 |
| Invalid email | 400 | 400 |
| Invalid year (10) | 400 | 400 |
| Invalid contact number (`12345`) | 400 | 400 |

## Step 11: Record Your Results

| Test | Expected status | Result |
|---|---|---|
| Create | 201 | 201 |
| Read all and read one | 200 | 200 |
| Update and read again | 200 | 200 (year changed to 2) |
| Duplicate email | 409 | 409 |
| Invalid body and malformed ID | 400 | 400 |
| Persistence after restart | 200 with same record | **Run this on your own Atlas and add a screenshot** |
| First delete | 200 | 200 |
| Read or delete after deletion | 404 | 404 |

> **Important:** these statuses came from my test run, which used an in-memory stand-in for the database. Run the requests in `test.http` against your own Atlas database, then replace this table with your actual results and screenshots (hide your connection string). The persistence-after-restart row can only be proven on your own database.

## Reflection (5-7 sentences)
Adding MongoDB made my Express application keep its student records even after the server restarts, which the array could not do. Joi checks the request body first, so invalid data returns a clear 400 error before the database is touched. Mongoose constraints and the unique index add a second layer, which stopped duplicate emails and student IDs with a 409 response. The CRUD controllers use `try...catch`, so every database problem produces a useful response instead of a hanging request. One error I met was a 400 "Invalid student ID" when opening `/students/view`, because the route was placed after the `/students` router, so `view` was read as an ID; moving it above the router fixed it. My earlier middleware and EJS layout, partials and dashboard still work, and the student page now shows records straight from MongoDB.

## Final Checklist
- [x] The original Express project was extended and its prior features still work.
- [x] The server connects to Atlas before listening, with one startup function.
- [x] The model defines constraints, timestamps, and a unique email index.
- [x] Joi rejects invalid bodies and forwards validated values.
- [x] All five CRUD endpoints work; invalid IDs and missing records are handled.
- [ ] Data remains after restarting the server. *(confirm on your own Atlas)*
- [x] The EJS student page reads saved records from MongoDB.
- [x] The final challenge fields and their tests are complete.
- [x] The submitted `.env.example` contains placeholders; no credentials are included.
