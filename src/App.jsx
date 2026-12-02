import {useState} from 'react';
import Dashboard from './dashboard/Dashboard';
import Editor from './editor/Editor';
export default function App(){const [id,setId]=useState(null);return id?<Editor id={id} onBack={()=>setId(null)}/>:<Dashboard onOpen={setId}/>;}
