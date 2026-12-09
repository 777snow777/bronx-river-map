import terms from "./glossary.json"
import "./panelcontainer.css";
import React, {useState} from 'react';


export default function Glossary(){
    const [expanded, setExpanded] = useState([])
    function toggleExpanded(term){
        setExpanded((prevExpanded)=>{
            if (prevExpanded.includes(term)){
                return prevExpanded.filter((t) => t !== term);
            }else{
                return [...prevExpanded, term];
            }
        })
    }

    return (
        <div className="glossary">
            {terms.map((term, index)=>(
                <div key={index} className="glossary-item">
                    <div className="glossary-term" onClick={()=>toggleExpanded(term.term)}><span>{term.term}</span><span style={{display: expanded.includes(term.term)? "none" : "block"}}>+</span> <span style={{display: expanded.includes(term.term)? "block" : "none"}}>-</span></div>
                    <div className="glossary-definition" style={{display: expanded.includes(term.term)? "block" : "none"}}>{term.definition}</div>
                </div>     
            ))}
        </div> 
    )
}