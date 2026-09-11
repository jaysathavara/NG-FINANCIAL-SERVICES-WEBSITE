import type {MetadataRoute} from 'next';
export default function manifest():MetadataRoute.Manifest{return {name:'NG Financial Services',short_name:'NG Finance',description:'Financial assistance and owner lead management',start_url:'/admin',display:'standalone',background_color:'#ffffff',theme_color:'#102c50',icons:[{src:'/brand/logo.png',sizes:'500x500',type:'image/png',purpose:'any'}]}}
