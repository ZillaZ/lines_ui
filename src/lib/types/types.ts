export interface DiscloudUser {
    userID: string,
    avatar: string,
    username: string,
    totalRamMb: string,
    ramUsedMb: string,
    subdomains: string[],
    customdomains: string[],
    apps: string[]
    plan: string,
    locale: string,
    planDataEnd: string
}

export interface App {
    id: string,
    avatarURL: string,
    name: string,
    type: number,
    online: boolean,
    ramKilled: boolean,
    exitCode: number,
    apts: string[],
    addedAtTimestamp: number,
    clusterName: string,
    syncGit: any,
    ram: number,
    mainFile: string,
    lang: string,
    mods: string[],
    audoDeployGit: string,
    autoRestart: boolean
}
