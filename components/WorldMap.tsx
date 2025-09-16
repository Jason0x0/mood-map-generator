import React, { useRef, useEffect, useState } from 'react';
import type { Coordinates } from '../types';

declare const d3: any;
declare const topojson: any;

interface WorldMapProps {
  onMapClick: (coords: Coordinates) => void;
  isLoading: boolean;
}

const WorldMap: React.FC<WorldMapProps> = ({ onMapClick, isLoading }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [geoData, setGeoData] = useState<any>(null);
  const [clickedPoint, setClickedPoint] = useState<Coordinates | null>(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json')
      .then(response => response.json())
      .then(data => setGeoData(data));
  }, []);

  useEffect(() => {
    if (!geoData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const { width, height } = svg.node().getBoundingClientRect();

    const land = topojson.feature(geoData, geoData.objects.countries);
    const projection = d3.geoMercator().fitSize([width, height], land);
    const path = d3.geoPath().projection(projection);

    svg.selectAll('*').remove(); // Clear previous render

    const g = svg.append('g');

    // Graticule (lat/long lines)
    g.append('path')
     .datum(d3.geoGraticule10())
     .attr('d', path)
     .attr('fill', 'none')
     .attr('stroke', '#4a5568')
     .attr('stroke-width', 0.5)
     .attr('stroke-opacity', 0.5);

    // Land masses
    g.append('path')
      .datum(land)
      .attr('d', path)
      .attr('fill', '#2d3748') // Corresponds to gray-800

    // Country borders
    g.append('path')
      .datum(topojson.mesh(geoData, geoData.objects.countries, (a, b) => a !== b))
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', '#718096') // Corresponds to gray-500
      .attr('stroke-width', 0.5);


    if (clickedPoint) {
      const pixelCoords = projection(clickedPoint);
      g.append('circle')
        .attr('cx', pixelCoords[0])
        .attr('cy', pixelCoords[1])
        .attr('r', 5)
        .attr('fill', 'rgb(56 189 248)') // sky-400
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5)
        .style('filter', 'drop-shadow(0 0 3px rgb(56 189 248 / 0.7))');
    }

    svg.on('click', (event: MouseEvent) => {
        if (isLoading) return;
        const [x, y] = d3.pointer(event);
        const coords = projection.invert([x, y]);
        setClickedPoint(coords);
        onMapClick(coords as Coordinates);
    });

    // Zoom and pan
    const zoom = d3.zoom()
        .scaleExtent([1, 8])
        .on('zoom', (event: any) => {
            g.attr('transform', event.transform);
        });
    svg.call(zoom);


  }, [geoData, clickedPoint, isLoading, onMapClick]);

  return (
    <div className={`relative w-full h-full cursor-pointer transition-opacity duration-500 ${isLoading ? 'opacity-50 cursor-wait' : 'opacity-100'}`}>
        <svg ref={svgRef} className="w-full h-full"></svg>
    </div>
  );
};

export default WorldMap;