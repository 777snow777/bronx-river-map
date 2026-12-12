import "./panelcontainer.css";
import React, {useEffect, useState} from 'react';
import WaterChart from "./WaterChart";
import { siteColors } from "./WaterExplorer";
export default function WaterVis({map, layer, sites, selectedTimeline, projectData}) {
    const [selectedData, setSelectedData] = useState(null)
    async function loadGeoJson() {
        const response = await fetch(layer.data);
        const geojson = await response.json(); 
        const parsedObjects = geojson.features.map((feature, index) => ({
          id: feature.id || index,
          site: feature.properties['Site Name'],
          date: feature.properties.Date,
          lng: feature.geometry.coordinates[0],
          lat: feature.geometry.coordinates[1],
          measurement: feature.properties[layer.classField]
        }));
        const datasets = parsedObjects.reduce((acc, f) => {
            const site = f.site;
            const rawDate = f.date;
            const yValue = Number(f.measurement); 
    
            if (!site || rawDate == null || Number.isNaN(yValue)) return acc;
            let siteEntry = acc.find((item) => item.id === site);
            if (!siteEntry) {
              siteEntry = {
                id: site,
                label: site,
                color: siteColors[site],
                points: [],
              };
              acc.push(siteEntry);
            }
            siteEntry.points.push({
              x: new Date(rawDate),
              y: yValue,
            });
        
            return acc;
          }, []);
        datasets.forEach((ds) => ds.points.sort((a, b) => a.x - b.x));
        setSelectedData(datasets)
    }

    function initLayerData(layerData){
        const datasets = layerData.reduce((acc, f) => {
            const site = f.site;
            const rawDate = f.date;
            const yValue = Number(f.measurement); 
            if (!site || rawDate == null || Number.isNaN(yValue)) return acc;
            let siteEntry = acc.find((item) => item.id === site);
            if (!siteEntry) {
              siteEntry = {
                id: site,
                label: site,
                color: siteColors[site],
                points: [],
              };
              acc.push(siteEntry);
            }
            siteEntry.points.push({
              x: new Date(rawDate),
              y: yValue,
            });
        
            return acc;
          }, []);
        datasets.forEach((ds) => ds.points.sort((a, b) => a.x - b.x));
        console.log(datasets)
        setSelectedData(datasets)
    }

    useEffect(()=>{
        let layerData = projectData.map((data)=>({
            id: data.id,
            site: data.site,
            date: data.date,
            lng: data.lng,
            lat: data.lat,
            measurement: data.measurements[layer.classField]
        }))
        initLayerData(layerData)
    }, [projectData])

    return (
        <div className="water-category">
            <div className="water-title">{layer.label}</div>
            <div className="water-desc">{layer.description}</div>
            {selectedData && (sites.length > 0) &&
                <WaterChart layer={layer} datasets={selectedData} sites={sites} timeline={selectedTimeline}/>
            }
        </div>
    )
}
