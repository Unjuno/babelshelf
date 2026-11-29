/** Commands accepted by the local Text inference Worker. Asset preparation stays on the host. */
export const textWorkerCommands=['init','status','load','unload','count','generate'] as const;
export type TextWorkerCommand=typeof textWorkerCommands[number];
export type TextWorkerRequest={id:number;cmd:TextWorkerCommand|'dispose';args?:any};
export type TextWorkerClient={loaded?:string|null;failed?:boolean;init:()=>Promise<unknown>;call:(cmd:TextWorkerCommand,args?:any,events?:any)=>Promise<any>;load:(id:string,events?:any)=>Promise<any>;unload:()=>Promise<any>;abort:()=>void|Promise<void>;worker:{terminate:()=>void}};

export function isTextWorkerCommand(command:unknown):command is TextWorkerCommand{
 return typeof command==='string'&&(textWorkerCommands as readonly string[]).includes(command);
}
