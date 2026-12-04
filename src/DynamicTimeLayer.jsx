import "./panelcontainer.css";
import React, { useState, useEffect } from 'react';

//project = metadata about the water monitoring project, projectData is parsed project data
export default function DynamicTimeLayer({ map,  project, projectData}) {
    const [max, setMax] = useState(0)
    const [min, setMin] = useState(0)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [layer,setLayer]=useState(project.datasets[0])
    const [selectedMeasurement, setSelectedMeasurement] = useState(project.datasets[0].classField)
    const [selectedTimeline, setSelectedTimeline] = useState("all")
    useEffect(()=>{
        setSelectedIndex(0)
        setSelectedTimeline("all")
        setSelectedMeasurement(project.datasets[0].classField)
        setLayer(project.datasets[0])
        setMax(projectData.length - 1)  
        if (!map.getSource(project.projectID+"-src")){
            map.addSource(project.projectID+"-src", {
                type: 'geojson',
                data: project.data
            }); 
            map.addLayer({
                'id': project.projectID,
                'type': 'circle',
                'source': project.projectID+"-src",
                'paint': {
                    'circle-color': [
                        'interpolate',
                        ['linear'],
                        ['get', selectedMeasurement],
                        layer.range[0], "#00AA00",
                        0.4*layer.range[1], "#b36d04", 
                        layer.range[1], "#AA0000"
                    ],
                    'circle-opacity': 1,
                    'circle-stroke-opacity': 0,
                    'circle-radius': 6
                }
            }); 
        }else{
            map.setPaintProperty(project.projectID, "circle-color", [
                'interpolate',
                ['linear'],
                ['get', selectedMeasurement],
                layer.range[0], "#00AA00",
                0.4*layer.range[1], "#b36d04", 
                layer.range[1], "#AA0000"
            ])
            map.setPaintProperty(project.projectID, "circle-opacity", 1)
        }
        map.setFilter(project.projectID, ['==', ['get', 'Date'], projectData[0].date]);
        map.moveLayer(project.projectID, "water-survey-sites")
    },[project, projectData])

    useEffect(()=>{
        return(()=>{
            map.setPaintProperty(project.projectID, "circle-opacity", 0)
        })
    }, [])


    function selectDate(e){
        let index =parseInt(e.target.value, 10)
        setSelectedIndex(index)
        map.setFilter(project.projectID, ['==', ['get', 'Date'], projectData[index].date]);
    }

    function displayDate(date){
        let parts = projectData[selectedIndex].date.split("-")
        return `${parts[1]}-${parts[2]}-${parts[0]}`
    }

    function changeMeasurement(e){
        let val = e.target.value
        setSelectedMeasurement(val)
        let pLayer = project.datasets.find((l)=>l.classField == val)
        setLayer(pLayer)
        map.setPaintProperty(project.projectID, "circle-color", [
            'interpolate',
            ['linear'],
            ['get', val], 
            pLayer.range[0], "#00AA00",
            0.4*pLayer.range[1], "#b36d04", 
            pLayer.range[1], "#AA0000"
        ])
    }

    function changeTimeline(e){
        let val = e.target.value
        let startIndex = 0
        let newData = projectData
        if (e.target.value != "all"){
            startIndex = projectData.findIndex((d)=> d.date.includes(val))
            newData = projectData.filter((d)=> d.date.includes(val))
        }
        setSelectedIndex(startIndex)
        setMin(startIndex)
        setSelectedTimeline(val)
        setMax(startIndex + newData.length - 1)
        console.log(startIndex)
        map.setFilter(project.projectID, ['==', ['get', 'Date'], projectData[startIndex].date]);
    }
    
    return (
        <div className="water-overlay">
            <div className="water-slider">
                <div className="dynamic-select-container">
                    <div className="select-measurement">
                        <select className="water-dropdown" value={selectedMeasurement} onChange={changeMeasurement}>
                            {project.datasets.map((layer, index) =>(
                                <option key={index} value={layer.classField}>{layer.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="select-measurement">
                        <select className="water-dropdown" value={selectedTimeline} onChange={changeTimeline}>
                            <option value="all">All Survey Years</option>
                            {project.years.map((year, index) =>(
                                <option key={index} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="date-input"><span>Date: </span><span className="selected-date">{displayDate()}</span></div>
                <input id="time-slider" type="range" min={min} max={max} step="1" value={selectedIndex} onChange={selectDate}/>   
            </div>     
            <div className="layer-gradient">
                <div className="gradient-color"  style={{background:`linear-gradient(to top, #00AA00, #b36d04, #AA0000)`}}></div>
                <div className="gradient-scale"><div>{layer.range[1]} <span style={{whiteSpace: "nowrap"}}>{layer.unit}</span></div><div>{layer.range[0]}</div></div>
             </div>   
        </div>
      );
}