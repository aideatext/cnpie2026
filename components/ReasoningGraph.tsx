
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AnalysisResult } from '../types.ts';

interface ReasoningGraphProps {
  data: AnalysisResult | null;
}

const ReasoningGraph: React.FC<ReasoningGraphProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
            setDimensions({
                width: entry.contentRect.width,
                height: entry.contentRect.height
            });
        }
    });
    
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || !data || data.nodes.length === 0 || dimensions.width === 0) return;

    const { width, height } = dimensions;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const defs = svg.append("defs");
    defs.append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 20)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#94a3b8");

    const simulation = d3.forceSimulation(data.nodes as any)
      .force("link", d3.forceLink(data.edges)
        .id((d: any) => d.id)
        .distance(120)
        .strength(0.4)
      )
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius((d: any) => (d.centrality * 20) + 20));

    const link = svg.append("g")
      .attr("stroke", "#94a3b8")
      .selectAll("line")
      .data(data.edges)
      .join("line")
      .attr("stroke-width", (d) => Math.max(1, d.strength * 3))
      .attr("stroke-dasharray", (d) => d.type === 'contrast' ? "5,5" : d.type === 'reinforcement' ? "2,2" : "none")
      .attr("marker-end", "url(#arrowhead)");

    const node = svg.append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .selectAll("circle")
      .data(data.nodes)
      .join("circle")
      .attr("r", (d) => 12 + (d.centrality * 18))
      .attr("fill", (d) => {
          switch(d.type) {
              case 'claim': return '#f87171';
              case 'evidence': return '#fbbf24';
              case 'conclusion': return '#34d399';
              default: return '#60a5fa';
          }
      })
      .call(drag(simulation) as any);

    const label = svg.append("g")
      .attr("class", "labels")
      .selectAll("text")
      .data(data.nodes)
      .join("text")
      .attr("dx", 15)
      .attr("dy", ".35em")
      .text((d) => d.label)
      .attr("font-size", "11px")
      .attr("font-weight", "500")
      .attr("fill", "#334155")
      .style("pointer-events", "none")
      .style("text-shadow", "0 1px 0 #fff, 1px 0 0 #fff, 0 -1px 0 #fff, -1px 0 0 #fff");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => Math.max(10, Math.min(width - 10, d.source.x)))
        .attr("y1", (d: any) => Math.max(10, Math.min(height - 10, d.source.y)))
        .attr("x2", (d: any) => Math.max(10, Math.min(width - 10, d.target.x)))
        .attr("y2", (d: any) => Math.max(10, Math.min(height - 10, d.target.y)));

      node
        .attr("cx", (d: any) => d.x = Math.max(15, Math.min(width - 15, d.x)))
        .attr("cy", (d: any) => d.y = Math.max(15, Math.min(height - 15, d.y)));
        
      label
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    function drag(simulation: d3.Simulation<d3.SimulationNodeDatum, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }
      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }
      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }
      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
        simulation.stop();
    };
  }, [data, dimensions]);

  return (
    <div ref={containerRef} className="w-full h-full">
        {(!data || data.nodes.length === 0) ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>Aún no hay datos de análisis disponibles.</p>
                <p className="text-sm opacity-75">Haz clic en "Analizar Contenido" para generar el grafo.</p>
            </div>
        ) : (
            <>
                <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="block"></svg>
                <div className="absolute bottom-2 right-2 flex flex-col gap-1 bg-white/90 p-2 rounded-lg text-[10px] text-slate-600 border border-slate-100 shadow-sm backdrop-blur-sm">
                    <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span> Concepto</div>
                    <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-400"></span> Premisa / Tesis</div>
                    <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Evidencia</div>
                    <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Conclusión</div>
                </div>
            </>
        )}
    </div>
  );
};

export default ReasoningGraph;
