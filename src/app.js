import express from "express"
import cors from "cors"

//Route Imports
import healthCheckRouter from "./routes/healthcheck.routes.js"
import authRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser"
import projectRouter from "./routes/project.route.js"
import taskRouter from "./routes/tasks.route.js"
import noteRouter from "./routes/notes.route.js"
import {ApiResponse} from "./utils/api-response.js"

const app = express()

//Basic Configuration
app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())

//CORS Configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"]
}))

app.use("/api/v1/healthcheck", healthCheckRouter)
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/projects",projectRouter)
app.use("/api/v1/tasks",taskRouter) 
app.use("/api/v1/notes",noteRouter)

app.get("/", (req,res) =>{
    res.send("Welcome to basecamy!")
})

app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
        return res
            .status(400)
            .json(new ApiResponse(400, null, "Invalid JSON request body"))
    }

    return next(err)
})

export default app