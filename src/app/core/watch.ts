export interface Watch {
  id: string; name: string; series: string; price: number; movement: string;
  caseMaterial: string; diameter: number; reserve: number; water: number;
  dial: string; metal: string; strap: string; description: string; photoPosition: string;
}
export const WATCHES: Watch[] = [
  {id:'epoque',name:'Époque',series:'Atelier collection',price:2400,movement:'Automatic',caseMaterial:'Rose-gold finish',diameter:39,reserve:48,water:50,dial:'#e8d8b6',metal:'#b37a56',strap:'#694332',description:'A warm sunray dial meets a restrained rose-gold silhouette, designed to move effortlessly from everyday to evening.',photoPosition:'left'},
  {id:'meridian',name:'Meridian',series:'Voyager collection',price:3200,movement:'Automatic',caseMaterial:'Stainless steel',diameter:40,reserve:72,water:100,dial:'#143b50',metal:'#b8c1c1',strap:'#7d888c',description:'A deep ocean-blue dial and a brushed steel case capture the quiet confidence of a modern everyday mechanical watch.',photoPosition:'center'},
  {id:'nocturne',name:'Nocturne',series:'Atelier collection',price:3950,movement:'Automatic',caseMaterial:'Gold finish',diameter:41,reserve:72,water:100,dial:'#171b19',metal:'#c0a067',strap:'#1c201d',description:'A dark dial framed in warm champagne gold. A refined expression of mechanical timekeeping.',photoPosition:'right'}
];
