import "./panelcontainer.css";
import React, {useEffect, useState} from 'react';
import waterProjects from "./water_layers.json"
import WaterVis from "./WaterVis";
import DynamicTimeLayer from "./DynamicTimeLayer";
export const siteColors = {
    "Yonkers - Muskrat Cove Outfall": "#EE2B2B", 
    "Yonkers - McLean & Wakefield Aves": "#EEB42B",  
    "Shoelace Park Canoe Launch": "#bdd102", 
    "Bronx - Burke Ave Bridge": "#9DEE2B",
    "Mitsubishi Riverwalk": "#1cb030",
    "Bronx - River Park at 182nd St": "#2BEECB",
    "Starlight Park - N. Dock": "#2BCBEE",
    "Concrete Plant Park": "#2B87EE",
    "Garrison Park": "#86cfbf", 
    "Hunts Point Riverside Park": "#2d7891",
    "Hunts Point": "#2d3791",
    "Soundview Park": "#a9b1e8",
    "HP009 Outfall": "#803bf7",
    "Soundview Park South": "#bc9bd4",
    "Soundview Park - Mouth of River": "#E22BEE",
    "Estuary": "#a83485",
    "East River": "#a3023b"
}
export default function WaterExplorer({map, appliedLayers}) {
    const [hide, setHide] = useState(true)
    const [selectedProject, setSelectedProject] = useState(waterProjects[0])
    const [showMetadata, setShowMetadata] = useState(false)
    const [showSiteList, setShowSiteList] = useState(true)
    const [sites, setSites] = useState([selectedProject.locations[0]])
    const [selectedTimeline, setSelectedTimeline] = useState("all")
    const [projectData, setProjectData] = useState(null)
    const [surveyYears, setSurveyYears] = useState([])
    function getSheetsData(project){
        const encodedSheet = encodeURIComponent(project.sheetName);
        let data = project.dataURL+encodedSheet
        console.log(data)
        fetch(data)
            .then((res) => res.text())
            .then((text) => {
                const jsonString = text.substring(47).slice(0, -2);
                const json = JSON.parse(jsonString);
                console.log(json)
                const parsedData = []
                let years = []
                json.table.rows.forEach((row, rowIndex)=>{
                    row.c.forEach((col, colIndex)=>{
                        let site = json.table.cols[colIndex].label 
                        let siteParts = site.split(" ")
                        if (siteParts.length > 1){
                            site = siteParts.slice(1).join(" ")
                        }
                        let date = row.c[0].f
                        let year = new Date(date).getFullYear()
                        if (project.locations.includes(site) && col && (year > Number(2013))){
                            let entry = {
                                id: `${rowIndex}-${colIndex}`,
                                site: site,
                                date: date,
                                lng: project.coord[site].lng,
                                lat: project.coord[site].lat,
                                measurements: {"enterococcus" : col.v}
                            }
                            parsedData.push(entry)
                            years.push(year)
                        }
                    })
                })
                setSurveyYears([...new Set(years)])
                parsedData.sort((a, b)=>{return new Date(a.date) - new Date(b.date)})
                setProjectData(parsedData)
                setSites(project.locations)
                if (!years.includes(selectedTimeline)){
                    setSelectedTimeline("all")
                }
            })
            .catch((err) => console.error('Failed to fetch sheet:', err));
    }

    async function loadProjectData(project) {
        let data = project.data
        if (project.name == "Project Water DROP"){
            getSheetsData(project)
            return
        }
        const response = await fetch(data);
        console.log(response)
        const geojson = await response.json(); 
        const parsedData = geojson.features.map((feature, index) => ({
          id: feature.id || index,
          site: feature.properties['Site Name'],
          date: feature.properties.Date,
          lng: feature.geometry.coordinates[0],
          lat: feature.geometry.coordinates[1],
          measurements: feature.properties
        })).sort((a, b)=>{return new Date(a.date) - new Date(b.date)});
        setProjectData(parsedData)
        setSites(project.locations)
        setSurveyYears(project.years)
        if (!project.years.includes(selectedTimeline)){
            setSelectedTimeline("all")
        }
    }

    function toggleLayers(){
        let next = !hide
        appliedLayers.forEach((layer)=>{
            map.setLayoutProperty(layer.id, 'visibility', next ? "none" : "visible") //Checked = Hide layers
        })  
        setHide(next)
    }

    useEffect(()=>{
        appliedLayers.filter((l) => (l.id != "boundary") && (l.id != "cso-locations")).forEach((layer)=>{
            map.setLayoutProperty(layer.id, 'visibility', "none") //Checked = Hide layers
        })  
        map.setLayoutProperty("water-survey-sites", 'visibility', 'visible')
        map.setPaintProperty("water-survey-sites", "circle-stroke-opacity",[ "case", ["in", ["get", "Site Name"], ["literal", selectedProject.locations]], 1, 0])
        loadProjectData(waterProjects[0])

        return (()=>{
            map.setPaintProperty("water-survey-sites", 'circle-opacity', '0')
            map.setPaintProperty("water-survey-sites", 'circle-stroke-opacity', 0)
            if (hide){
                appliedLayers.filter((l) => l.id != "boundary").forEach((layer)=>{
                    map.setLayoutProperty(layer.id, 'visibility', "visible")
                })
            }
        })
    },[])

    function handleProjectChange(event){
        let selectedProjName = event.target.value
        let next = waterProjects.find((proj)=>proj.name == selectedProjName)
        console.log(selectedProject.projectID)
        if (map.getLayer(selectedProject.projectID)){
            map.setPaintProperty(selectedProject.projectID, "circle-opacity", 0)
        }
        setSelectedProject(next)
        map.setPaintProperty("water-survey-sites", "circle-stroke-opacity",[ "case", ["in", ["get", "Site Name"], ["literal", next.locations]], 1, 0])
        loadProjectData(next)
    }

    function highlightName(name){
        map.setPaintProperty("water-survey-sites", "circle-color","#e6e600")
        map.setPaintProperty("water-survey-sites", "circle-opacity",['case', ['==', ['get', "Site Name"], name], 1, 0]
        )
    }

    function removeHighlightName(){
        map.setPaintProperty("water-survey-sites", "circle-opacity", 0)
    }

    function toggleSitesList(){
        let next = !showSiteList
        setShowSiteList(next)
    }

    function selectTimeline(e){
        setSelectedTimeline(e.target.value)
    }

    function selectAllSites(e){
        setSites(selectedProject.locations)
    }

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
    

    return(
        <div className="water-explorer">
            <div className="explorer-body">
                <div className="explorer-tool">
                    <div className="toggle-layers">
                        <input type="checkbox" checked={hide} onChange={toggleLayers}/>
                        <div className="checkbox-label">Hide map layers</div>
                    </div>
                    <div className="cso-legend"><div className="cso-icon"></div><p>Combined Sewage Overflow Outfall</p></div>
                    <div className="project-option">
                        <div className="filter-heading">Project</div>
                        <select className="water-project" name="waterProject" value={selectedProject.name} onChange={handleProjectChange}>
                            {waterProjects.map((project, index) =>(
                                <option key={index} value={project.name}>{project.name}</option>
                            ))}                   
                        </select>
                    </div>
                    <div className="water-heading">
                        <div className="water-title">{selectedProject.name}</div>
                        <button className="toggle-info" aria-label="More info" onClick={()=>setShowMetadata(!showMetadata)}>
                        ℹ
                        </button>
                    </div>
                    {showMetadata && <div className="water-meta">
                        {selectedProject.projectDesc && <div className="water-desc">{selectedProject.projectDesc}</div>}
                        <div style={{fontWeight: 700}}><a href={selectedProject.projectURL}>Source Data</a></div>
                    </div>}
                    <div className="water-ctrls">                        
                        <div className="filter-heading">Timeline</div>
                        <select className="select-timeline" value={selectedTimeline} onChange={selectTimeline}>
                            <option value="all">All survey years</option>
                            {surveyYears.map((year, index)=>(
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
                        {sites && <div className="sites" style={{display: showSiteList ? "flex" : "none"}}>
                        <div className="select-all-sites" onClick={selectAllSites}> Select All</div> 
                        {selectedProject.locations.map((site, index)=>(
                        <div className="select-site" key={index} onMouseEnter={()=>highlightName(site)} onMouseLeave={()=>removeHighlightName(site)}>
                            <div>
                                <input type="checkbox" checked={sites.includes(site)} name={site} onChange={updateSelectedSites}/>
                                <span>{site}</span>
                            </div>
                            <div className={"circle-legend"} style={{background: siteColors[site]}}></div>
                        </div>
                    ))}
                    </div>
                    }  
                </div>
                {projectData && selectedProject.datasets.map((layer, index) =>(
                        <WaterVis key={index} map={map} layer={layer} sites={sites} selectedTimeline={selectedTimeline} projectData={projectData}/>
                    ))} 
                </div>
                {projectData && <DynamicTimeLayer map={map} project={selectedProject} projectData={projectData} years={surveyYears}/>}
            </div>
        </div>    
    )
}