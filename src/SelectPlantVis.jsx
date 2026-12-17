import React, {useRef, useState, useEffect} from 'react';
import { renderLayer } from "./Map";

export default function PlantVis({map, layers}) {
    const [selectedGroup, setSelectedGroup] = useState(layers[0])
    const currSelected = useRef(selectedGroup)
    function handleChangeGroup(event){
        let id = event.target.value
        let sel = layers.find((l)=> l.id == id)
        if (sel == currSelected.current){return}
        map.setPaintProperty(currSelected.current.id, 'fill-opacity', 0);
        setSelectedGroup(sel)
        console.log(currSelected.current)
        currSelected.current = sel
        // let layer = layers.find((layer)=>layer.id == id)
        if (!map.getLayer(sel.id)) {
            renderLayer(sel, map)
        }else{
            map.setPaintProperty(sel.id, 'fill-opacity', 1);
        }
        map.moveLayer(sel.id, "rsa-sites");
        
    }
    
    useEffect(()=>{
        if (!map.getLayer(layers[0].id)) {
            renderLayer(layers[0], map)
        }else{
            map.setPaintProperty(layers[0].id, 'fill-opacity', 1);
        }
        map.moveLayer(layers[0].id, "rsa-sites");
        return () => {
            if (currSelected.current != null){
                map.setPaintProperty(currSelected.current.id, 'fill-opacity', 0);
            }
        };
    }, [])
    return(
        <div className="explorer-inner">
            <div className="rsa-ctrls">
                <div className="filter-heading">Plant group</div>
                <select className="plant-group" name="plantGroup" value={currSelected.current.id} onChange={(e)=>{handleChangeGroup(e)}}>
                    {layers.map((layer, index) => (
                        <option key={index} value={layer.id}>{layer.label}</option>
                    ))}
                </select>
                {(currSelected.current != null) && 
                <>
                    <div className="layer-gradient">
                        <div className="gradient-color" style={{background: `linear-gradient(to top, #FFFFFF, ${(currSelected.current.id.includes("invasive")) ? '#e30202' : '#0202d4'}`}}></div>
                        <div className="gradient-scale"><div>{currSelected.current.classRange[1]}</div><div>{currSelected.current.classRange[0]}</div></div>
                        <div>{currSelected.current.units}</div>
                    </div>
                    <div className="layer-single">
                        <div className="fill-color" style={{background: "#474747"}}></div>
                        <div>No data for this site</div>
                    </div>
                </>
                }
            </div>
        </div>
    )

}
