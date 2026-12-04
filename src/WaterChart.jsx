import { LineChart, lineClasses } from "@mui/x-charts";
import React, {useMemo} from 'react';
export default function WaterChart({sites, datasets, timeline, layer}){
    const { xValues, series } = useMemo(() => {
        if (!datasets.length) return { xValues: [], series: [] };
        let selected = datasets.filter((entry)=>sites.includes(entry.id)) 
        let dates = Array.from(
          new Set(
            selected.flatMap((ds) => {
                let filtered = ds.points
                if (timeline != "all"){
                    filtered = ds.points.filter((pt)=>pt.x.getFullYear() === Number(timeline))
                }
                return filtered.map((pt) => pt.x.getTime())
            })
          )
        ).sort((a, b) => a - b);
        const stackedSeries = selected.map((ds) => {
            let filtered = ds.points
            if (timeline != "all"){
                filtered = ds.points.filter((pt)=>pt.x.getFullYear() === Number(timeline))
            }
            const pointMap = new Map(
            filtered.map((pt) => [pt.x.getTime(), pt.y]));
    
            return {
                id: ds.id,
                label: ds.label,
                color: ds.color,
                data: dates.map((ts) =>
                pointMap.has(ts) ? pointMap.get(ts) : null
                ),
                area: false,  
                showMark: false,
            };
            });
    
        return {
          xValues: dates.map((ts) => new Date(ts)),
          series: stackedSeries,
        };
      }, [timeline, sites, datasets]);
    return (
        <>
        {series && <div className="chart-water" style={{width: "100%"}}>
            <div style={{paddingTop: "2%", textAlign: "center", fontWeight: 600}}>{layer.symbolName}</div>
            <LineChart
                xAxis={[
                    {
                      data: xValues,
                      scaleType: 'time',
                      valueFormatter: (date) => date.toLocaleDateString(),
                    },
                  ]}
                yAxis={[
                    {
                      width: 22, 
                      tickSize: 3,
                      domainLimit: 'strict', 
                      tickNumber: 3, 
                      tickLabelStyle: { fontSize: 9 },
                      valueFormatter: (value) =>
                        value >= 1000 ? `${value / 1000}k` : `${value}`,
                      domainLimit: (minValue, maxValue) => ({
                        min: minValue,
                        max: maxValue + (maxValue - minValue) * 0.1, // Adds 15% breathing room at the top
                      }),
                    },
                  ]}
                series={series}
                height={350}
                sx={{
                  [`& .${lineClasses.line}`]: {
                    strokeWidth: 1,
                    opacity: 0.6
                  },
                }}
                margin={{top: 15, left: 5, bottom: 5, right: 10}}
            />
        </div>}
        </>
        
    )
}