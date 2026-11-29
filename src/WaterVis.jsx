import "./panelcontainer.css";
import React, {useEffect, useState} from 'react';
import WaterChart from "./WaterChart";
import { siteColors } from "./WaterExplorer";
export default function WaterVis({map, layer}) {
    const [sites, setSites] = useState(null)
    const [selectedData, setSelectedData] = useState(null)
    const [selectedTimeline, setSelectedTimeline] = useState("all")
    const [showSiteList, setShowSiteList] = useState(true)
    useEffect(()=>{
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
            setSites(layer.locations) // set all as true initially
        }
        loadGeoJson()
    }, [])

    useEffect(()=>{
        map.setLayoutProperty("water-survey-sites", 'visibility', 'visible')
        return (()=>{
            map.setLayoutProperty("water-survey-sites", 'visibility', 'none')
        })
    })

    function updateSelectedSites(e){
        let selectedSite = e.target.name
        setSites((prevSites) => {
            if (prevSites.includes(selectedSite)) {
              return prevSites.filter((s) => s !== selectedSite);
            } else {
              return [...prevSites, selectedSite];
            }
        });
    }

    function toggleSitesList(){
        let next = !showSiteList
        setShowSiteList(next)
    }

    function selectTimeline(e){
        setSelectedTimeline(e.target.value)
    }

    return (
        <div className="water-category">
            <div className="water-heading">{layer.label}</div>
            <div className="water-ctrls">
                <div className="filter-heading">Timeline</div>
                <select className="select-timeline" value={selectedTimeline} onChange={selectTimeline}>
                    <option value="all">All survey years</option>
                    {layer.years.map((year, index)=>(
                        <option key={index} value={year}>{year}</option>
                    ))}
                </select>
                <div className="water-sites-list">
                    {showSiteList ?
                        <div className="toggle-site-list" onClick={toggleSitesList}>-</div>
                        :
                        <div className="toggle-site-list" onClick={toggleSitesList}>+</div>
                    }
                    <div className="filter-heading">Survey Sites (North to South):</div>

                </div>
                {sites && <div className="sites" style={{display: showSiteList ? "block" : "none"}}>
                    {layer.locations.map((site, index)=>(
                        <div className="select-site" key={index}>
                            <input type="checkbox" checked={sites.includes(site)} name={site} onChange={updateSelectedSites}/>
                            <span>{site}</span>
                        </div>
                    ))}
                </div>}
            </div>
            {selectedData && (sites.length > 0) &&
                <WaterChart layer={layer} datasets={selectedData} sites={sites} timeline={selectedTimeline}/>
            }
        </div>
    )
}
