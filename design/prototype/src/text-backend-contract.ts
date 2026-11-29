/** Worker-backed text engine boundary shared by the router and backend adapter. */
export type TextBackend={manifest:any;loaded?:string|null;failed?:boolean;init:()=>Promise<any>;call:(cmd:string,args?:any,events?:any)=>Promise<any>;load:(id:string,events?:any)=>Promise<any>;unload:()=>Promise<any>;abort:()=>void|Promise<void>;worker:{terminate:()=>void}};
