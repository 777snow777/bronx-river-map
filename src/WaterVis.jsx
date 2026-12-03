import "./panelcontainer.css";
import React, {useEffect, useState} from 'react';
import WaterChart from "./WaterChart";
import { siteColors } from "./WaterExplorer";
export default function WaterVis({map, layer}) {
    const [sites, setSites] = useState([layer.locations[0]])
    const [selectedData, setSelectedData] = useState(null)
    const [selectedTimeline, setSelectedTimeline] = useState("all")
    const [showSiteList, setShowSiteList] = useState(true)
    const [showMetadata, setShowMetadata] = useState(false)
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
        }
        loadGeoJson()
    }, [])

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

    function highlighName(name){
        const currentColor = map.getPaintProperty("water-survey-sites",'circle-color');
        map.setPaintProperty("water-survey-sites", "circle-color",[
            'case',
            ['==', ['get', "Site Name"], name], 
            "#e6e600",
            currentColor
          ]
          )
          map.setPaintProperty("water-survey-sites", "circle-stroke-color",[
            'case',
            ['==', ['get', "Site Name"], name], 
            "#e6e600",
            "#068ebf"
          ]
          )
    }

    function removeHighlighName(name){
        map.setPaintProperty("water-survey-sites", 'circle-color', [
            'match',
            ['get', 'Site Name'],
            ...Object.entries(siteColors).flat(),
            "#000000"
        ]
        )
        map.setPaintProperty("water-survey-sites", "circle-stroke-color", "#068ebf")
    }

    function toggleSitesList(){
        let next = !showSiteList
        setShowSiteList(next)
    }

    function selectTimeline(e){
        setSelectedTimeline(e.target.value)
    }

    function selectAllSites(e){
        setSites(layer.locations)
    }
    return (
        <div className="water-category">
            <div className="water-heading">
                <div className="water-title">{layer.label}</div>
                <button className="toggle-info" aria-label="More info" onClick={()=>setShowMetadata(!showMetadata)}>
                  ℹ
                </button>
            </div>
            {showMetadata && <div className="water-meta">
                {layer.description && <div className="water-desc">{layer.description}</div>}
                <div style={{fontWeight: 700}}>Source Data: <a href={layer.sourceURL}>{layer.sourceName}</a></div>
            </div>}
            <div className="water-ctrls">
                <div className="filter-heading">Timeline</div>
                <select className="select-timeline" value={selectedTimeline} onChange={selectTimeline}>
                    <option value="all">All survey years</option>
                    {layer.years.map((year, index)=>(
                        <option key={index} value={year}>{year}</option>
                    ))}
                </select>
                <div className="water-sites-list">
                    <div className="filter-heading">Survey Sites (North to South):</div>
                    {showSiteList ?
                        <div className="toggle-site-list" onClick={toggleSitesList}>-</div>
                        :
                        <div className="toggle-site-list" onClick={toggleSitesList}>+</div>
                    }

                </div>
                {sites && <div className="sites" style={{display: showSiteList ? "block" : "none"}}>
                    <div className="select-all-sites" onClick={selectAllSites}> Select All</div> 
                    {layer.locations.map((site, index)=>(
                        <div className="select-site" key={index} onMouseEnter={()=>highlighName(site)} onMouseLeave={()=>removeHighlighName(site)}>
                            <div>
                                <input type="checkbox" checked={sites.includes(site)} name={site} onChange={updateSelectedSites}/>
                                <span>{site}</span>
                            </div>
                            <div className={"circle-legend"} style={{background: siteColors[site]}}></div>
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
