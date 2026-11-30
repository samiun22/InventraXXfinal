import Task from "../models/Task.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import {writeAudit} from "../utils/audit.js";
export const listTasks=asyncHandler(async(req,res)=>{
 const filter=req.user.role==="admin"?{}:{assignedTo:req.user._id};
 if(req.query.status)filter.status=req.query.status;
 const tasks=await Task.find(filter).populate("assignedTo","name email").populate("createdBy","name").sort({dueDate:1});
 res.json({tasks});
});
export const createTask=asyncHandler(async(req,res)=>{
 const {title,description,assignedTo,dueDate,priority}=req.body;
 const task=await Task.create({title,description,assignedTo:assignedTo||req.user._id,dueDate,priority,createdBy:req.user._id});
 await writeAudit({user:req.user,action:"TASK_CREATED",entity:"Task",entityId:task._id,req});
 res.status(201).json({task});
});
export const updateTask=asyncHandler(async(req,res)=>{
 const task=await Task.findById(req.params.id);if(!task)return res.status(404).json({message:"Task not found"});
 if(req.user.role!=="admin"&&String(task.assignedTo)!==String(req.user._id))return res.status(403).json({message:"Not your task"});
 const allowed=req.user.role==="admin"?["title","description","dueDate","priority","status","assignedTo"]:["status"];for(const k of allowed)if(req.body[k]!==undefined)task[k]=req.body[k];
 await task.save();await writeAudit({user:req.user,action:"TASK_UPDATED",entity:"Task",entityId:task._id,req});res.json({task});
});