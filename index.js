import dotenv from "dotenv"
import { app } from "./src/app.js"
import connectDB from './src/config/db.js'

dotenv.config({
    path: './.env'
})

connectDB()
.then(()=>{
    app.on("error",(error) => {
        console.log(error)
        throw error
    })
})
.then(()=>{
   app.listen(process.env.PORT || 4000, () => {
  console.log(` App running on port: ${process.env.PORT}`);
});

})
.catch((err) => {
    console.log(`App cannot run! ${err}`)
})