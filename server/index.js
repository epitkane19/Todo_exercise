import express from 'express' 
import cors from 'cors' 
import todoRouter from './routes/todoRouter.js'
import userRouter from './routes/userRouter.js'

const port = process.env.PORT

const app = express() 
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: false}))
app.use('/',todoRouter)
app.use('/user',userRouter) 

app.use((err,req,res,next) => { 
  const statusCode = err.status || 500 
  res.status(statusCode).json({ 
    error: { 
      message: err.message, 
      status: statusCode   
    } 
  }) 
})

app.get('/', (req, res) => { 
  pool.query('SELECT * FROM task', (err, result) => { 
    if (err) { 
      return res.status(500).json({error: err.message})       
    } 
    res.status(200).json(result.rows) 
  }) 
})

app.listen(port, () => {   
console.log(`Server is running on http://localhost:${port}`) 
})

app.post('/create', (req, res) => {   
    const { task } = req.body 

    if (!task) { 
        return res.status(400).json({error: 'Task is required'}) 
    } 

    pool.query('insert into task (description) values ($1) returning *', [task.description],  
        (err, result) => { 
        if (err) { 
            return res.status(500).json({error: err.message}) 
        } 
        res.status(201).json({id: result.rows[0].id, description: task.description}) 
    }) 
})

app.delete('/delete/:id', (req, res) => { 
    const { id } = req.params 

    console.log(`Deleting task with id: ${id}`) 
    pool.query('delete from task WHERE id = $1',  
        [id], (err, result) => { 
        if (err) { 
            console.error(err.message) 
            return res.status(500).json({error: err.message}) 
        } 
        if (result.rowCount === 0) { 
            return res.status(404).json({error: 'Task not found'}) 
        } 
        return res.status(200).json({id:id}) 
    }) 
})