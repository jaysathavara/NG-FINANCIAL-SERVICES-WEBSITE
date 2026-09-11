import {getServices} from '@/lib/content';
export async function GET(){return Response.json(await getServices(),{headers:{'Cache-Control':'no-store'}})}
