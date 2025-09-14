<script lang="ts">
 import type { DiscloudUser, App } from "$lib"
 import Restart from "$lib/assets/Restart.svelte";
 import Status from "$lib/assets/Status.svelte";
 import { fade, fly } from "svelte/transition";
 import AppState from "./AppState.svelte";

 const api_url = "https://api.discloud.app/v2"
 let api_key : string = $state("")
 const default_headers = $derived({
     "api-token": api_key
 })
 let user_data : DiscloudUser | undefined = $state()
 let username = $derived(user_data ? user_data.username : "Not logged in")
 let apps = $derived(user_data ? user_data.apps.map(async (app_id: string) => await get_app(app_id))
                   : [
                       //{app_id: "1757554840284", status: {text: "Online", color: "green"}, app: {"id":"1757554840284","avatarURL":"https://cdn.livepix.gg/profile/avatars/b2c19240-0e92-49cf-8f5e-a383c804ecd8.png","name":"Lines Bot","type":0,"online":true,"ramKilled":false,"exitCode":0,"apts":["pkg-config","libssl-dev","curl","git","wget","openssh-client"],"addedAtTimestamp":1757554840176,"clusterName":"MID","syncGit":null,"ram":256,"mainFile":"main.py","lang":"python","mods":[],"autoDeployGit":"no","autoRestart":false}},
                       //{app_id: "1757727894128", status: {text: "Online", color: "green"}, app: {"id":"1757727894128","avatarURL":"https://i.ibb.co/5g0mHBmw/Uma07.png","name":"Better Lines Bot","type":0,"online":true,"ramKilled":false,"exitCode":0,"apts":["curl","git","wget","openssh-client","ffmpeg","pkg-config","libssl-dev","libsm6","libxext6","libtool","cmake","make","libgl1-mesa-dev","libegl1-mesa-dev","libglib2.0-0","libnss3","libatk1.0-0","libatk-bridge2.0-0","libcups2","libdrm2","libxcomposite1","libxdamage1","libxfixes3","libxrandr2","libgbm1","libxkbcommon0","libpango-1.0-0","libcairo2","libasound2","libgtk-3-0","libxshmfence-dev","libdrm-dev","libgbm-dev","libx11-xcb-dev"],"addedAtTimestamp":1757727894124,"clusterName":"MID","syncGit":null,"ram":512,"mainFile":"main.js","lang":"javascript","mods":[],"autoDeployGit":"no","autoRestart":false}}
 ])

 let selected_app : AppInfo | undefined = $state()

 interface AppStatus {
     text: string,
     color: string
 }

 interface NetworkDetails {
     down: string,
     up: string
 }

 interface AppDetails {
     id: string,
     container: string,
     cpu: string,
     memory: string,
     ssd: string,
     netIO: NetworkDetails,
     last_restart: string,
     startedAt: string
 }

 interface AppInfo {
     app_id: string,
     app: App | undefined,
     status: AppStatus,
     details: AppDetails | undefined
 }

 async function get_app(app_id: string) : Promise<AppInfo> {
     const base_response = await fetch(`${api_url}/app/${app_id}`, {
         headers: default_headers
     })
     const app = base_response.ok ? JSON.parse(await base_response.text()).apps : undefined
     const details_response = await fetch(`${api_url}/app/${app_id}/status`, {
         headers: default_headers
     })
     const details = details_response.ok ? JSON.parse(await details_response.text()).apps : undefined
     return {
         app_id,
         app,
         status: !app ? {text:"Internal Error", color: "pink"} :  app.online ? { text: "Online", color: "green" } : { text: "Offline", color: "red" },
         details
     }
 }

 function get_user() {
     set_toast("Logging in...", "yellow", 2500)
     fetch(`${api_url}/user`, {
         headers: default_headers
     })
         .then(async r => {
             if(r.status != 200) return
             const aux = JSON.parse(await r.text())
             user_data = aux.user
             set_toast("Logged in", "green", 2500)
         })
         .catch(_ => username = "Fetch failed")
 }

 async function update_app_status(index: number, status: AppStatus) {
     const updatedApps = [...apps];
     updatedApps[index] = {
         ... await updatedApps[index],
         status
     };
     apps = updatedApps;
 }

 function update_app(index: number, app: AppInfo) {
     const updatedApps = [...apps];
     updatedApps[index] = app;
     apps = updatedApps;
 }

 async function restart_app(app_id: string) {
     let app_index = -1
     for(let i = 0; i < apps.length; i++) {
         const app_info = await apps[i]
         if(app_info.app_id != app_id) continue
         app_index = i
     }
     if(app_index == -1) {
         set_toast("App not found", "red", 2500)
         return
     }
     const app_info = await apps[app_index]
     if(app_info.status.text == "Restarting") {
         set_toast("App is restarting already", "red", 2500)
     }
     set_toast("Restarting...", "yellow", 2500)
     update_app_status(app_index, { text: "Restarting", color: "yellow" })
     const response = await fetch(`${api_url}/app/${app_id}/restart`, {
         method: "PUT",
         headers: default_headers
     })
     if(!response.ok) {
         set_toast("App restart failed", "red", 2500)
         update_app_status(app_index, { text: "Restart failed", color: "orange" })
         return
     }
     const new_info = await get_app(app_id)
     update_app(app_index, new_info)
     set_toast("App restarted successfully", "green", 2500)
 }

 interface Toast {
     message: string,
     color: string
 }

 let toast : Toast | undefined = $state()

 function set_toast(message: string, color: string, time: number) {
     toast = {
         message,
         color
     }
     setTimeout(() => toast = undefined, time)
 }
 setTimeout(() => {
     set_toast("Penis", "green", 2500)
 }, 500)
</script>

{#if toast}
    <div in:fly={ { x:200 } } out:fade class="w-2/10 h-1/10 absolute bg-white end-4 top-4 rounded-xl flex flex-col items-center justify-center">
        <div class="w-2/5">
            <Status text={toast.message} color={toast.color} />
        </div>
    </div>
{/if}

<div class="h-screen w-screen bg-[#222] flex flex-col px-4 py-4">
    <div class="w-full h-1/10 bg-[#111] flex rounded-xl">
        <div class="flex justify-around w-1/2 items-center py-1">
            <button class="bg-white px-4 py-1 rounded-xl" onclick={get_user}>Log In</button>
            <input class="w-4/5 rounded-xl border-0" type="password" bind:value={api_key}/>
        </div>
        <div class="w-1/2 flex items-center">
            <div class="flex items-center gap-x-3">
                {#if user_data}
                    <img class="h-12 w-12 rounded-full object-cover" src={user_data.avatar} alt="user icon"/>
                {/if}
                <p class="text-white">{username}</p>
            </div>
        </div>
    </div>
    <div class="flex flex w-full h-full items-center">
        {#if username}
            <div class="flex flex-col w-1/2 h-9/10">
                {#each apps as app_info}
                    {#await app_info}
                        <p>Loading...</p>
                    {:then app_info}
                        <div role="button" tabindex="0" onclick={() => selected_app = app_info} in:fly={{y: 200}} out:fade class={`h-1/10 bg-${!selected_app ? "[#111]" : selected_app.app_id == app_info.app_id ? "green-900" : "[#111]"} text-white flex px-4 my-1 mx-1 items-center justify-between rounded-xl`}>
                            <div class="flex w-2/5 h-full items-center">
                                <img class="object-cover rounded-full h-4/5 mx-1" src={app_info.app.avatarURL} alt="app icon"/>
                                <p class="mx-1">{app_info.app.name}</p>
                            </div>
                            <div class="w-1/5 flex items-center">
                                <Status text={app_info.status.text} color={app_info.status.color} />
                            </div>
                            <div class="h-4/5 w-1/5 flex">
                                <button onclick={() => restart_app(app_info.app_id)} class="rounded-xl">
                                    <Restart css_class="h-4/5" color="white"/>
                                </button>
                            </div>
                        </div>
                    {/await}
                {/each}
            </div>
            <AppState {selected_app} />
        {/if}
    </div>
</div>
