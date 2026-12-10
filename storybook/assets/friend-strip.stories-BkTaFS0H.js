import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{i,o as a}from"./avatars-BqAyZYcC.js";import{a as o,r as s}from"./human-traits-CwxU93kk.js";import{n as c,t as l}from"./friend-strip-ButOK761.js";var u,d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{n(),a(),o(),c(),u=r(),t(),{expect:d,fn:f,within:p}=__STORYBOOK_MODULE_TEST__,m=18e11,h=e=>e===`none`?null:e,g=(e,t,n={})=>({displayName:e,avatar:{class:`human`,traits:{...s(t),...n}}}),_={title:`UI/FriendStrip`,component:l,parameters:{layout:`centered`},args:{nowMs:m,friends:[]}},v={args:{devOnline:!0,devMood:`energetic`,miraOnline:!0,miraMood:`none`,samMinutesAgo:12,samCachedMood:`low`,showAdd:!0},argTypes:{devMood:{control:`select`,options:[`none`,...i]},miraMood:{control:`select`,options:[`none`,...i]},samCachedMood:{control:`select`,options:[`none`,...i]},samMinutesAgo:{control:{type:`range`,min:0,max:30,step:1},description:`Online while under 5 minutes`}},render:({devOnline:e,devMood:t,miraOnline:n,miraMood:r,samMinutesAgo:i,samCachedMood:a,showAdd:o})=>{let s=[{id:`dev`,identity:g(`Dev`,`male`,{hair:`short`,skin:`tone-3`}),presence:{lastSeenMs:e?179999998e4:0,mood:h(t),moodAtMs:h(t)?179999998e4:null}},{id:`mira`,identity:g(`Mira`,`female`,{hair:`buns`,hairColor:`black`,skin:`tone-6`}),presence:{lastSeenMs:n?179999996e4:0,mood:h(r),moodAtMs:h(r)?179999996e4:null}},{id:`sam`,identity:g(`Sam`,`non-binary`,{hair:`curly`,hairColor:`auburn`,freckles:`heavy`}),presence:{lastSeenMs:m-i*6e4,mood:h(a),moodAtMs:h(a)?m-i*6e4:null}}];return(0,u.jsx)(`div`,{className:`w-80 p-4`,children:(0,u.jsx)(l,{friends:s,nowMs:m,onAdd:o?f():void 0})})},play:async({canvasElement:e})=>{let t=p(e);await d(t.getByRole(`img`,{name:`Dev, online, Energetic`})).toBeVisible(),await d(t.getByRole(`img`,{name:`Mira, online`})).toBeVisible(),await d(t.getByRole(`img`,{name:`Sam, offline, Low`})).toBeVisible(),await d(e.querySelectorAll(`[data-online]`)).toHaveLength(2),await d(t.getByRole(`button`,{name:`Add a friend`})).toBeVisible()}},y=(e,t,n,r,i,a={})=>({id:e,identity:g(t,n,a),presence:{lastSeenMs:r,mood:i,moodAtMs:i?r:null}}),b={render:()=>(0,u.jsxs)(`div`,{className:`flex w-80 flex-col gap-6 p-4`,children:[(0,u.jsx)(l,{friends:[],nowMs:m,onAdd:f()}),(0,u.jsx)(l,{nowMs:m,friends:[y(`a`,`Sam`,`non-binary`,17999964e5,`irritable`,{hair:`curly`}),y(`b`,`Ana`,`female`,17999136e5,`happy`,{hair:`buns`,skin:`tone-6`})]}),(0,u.jsx)(l,{nowMs:m,onAdd:f(),friends:[y(`c`,`Dev`,`male`,179999998e4,`energetic`,{hair:`short`}),y(`d`,`Mira`,`female`,179999996e4,null,{hair:`buns`,skin:`tone-6`}),y(`e`,`Lee`,`male`,179999994e4,`low`,{hair:`locs`,skin:`tone-9`})]})]})},x=[`PresenceBoard`,`Variants`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    devOnline: true,
    devMood: "energetic",
    miraOnline: true,
    miraMood: "none",
    samMinutesAgo: 12,
    samCachedMood: "low",
    showAdd: true,
  },
  argTypes: {
    devMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    miraMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    samCachedMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    samMinutesAgo: {
      control: { type: "range", min: 0, max: 30, step: 1 },
      description: \`Online while under \${ONLINE_WINDOW_SECONDS / 60} minutes\`,
    },
  },
  render: ({ devOnline, devMood, miraOnline, miraMood, samMinutesAgo, samCachedMood, showAdd }) => {
    const friends: StripFriend[] = [
      {
        id: "dev",
        identity: identity("Dev", "male", { hair: "short", skin: "tone-3" }),
        presence: {
          lastSeenMs: devOnline ? NOW - 20_000 : 0,
          mood: mood(devMood),
          moodAtMs: mood(devMood) ? NOW - 20_000 : null,
        },
      },
      {
        id: "mira",
        identity: identity("Mira", "female", { hair: "buns", hairColor: "black", skin: "tone-6" }),
        presence: {
          lastSeenMs: miraOnline ? NOW - 40_000 : 0,
          mood: mood(miraMood),
          moodAtMs: mood(miraMood) ? NOW - 40_000 : null,
        },
      },
      {
        id: "sam",
        identity: identity("Sam", "non-binary", {
          hair: "curly",
          hairColor: "auburn",
          freckles: "heavy",
        }),
        presence: {
          lastSeenMs: NOW - samMinutesAgo * 60_000,
          mood: mood(samCachedMood),
          moodAtMs: mood(samCachedMood) ? NOW - samMinutesAgo * 60_000 : null,
        },
      },
    ];
    return (
      <div className="w-80 p-4">
        <FriendStrip friends={friends} nowMs={NOW} onAdd={showAdd ? fn() : undefined} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Dev, online, Energetic" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Mira, online" })).toBeVisible();
    // Sam last sent a heartbeat 12 minutes ago, so he is offline: no dot, and the mood he shared is still shown.
    await expect(canvas.getByRole("img", { name: "Sam, offline, Low" })).toBeVisible();
    await expect(canvasElement.querySelectorAll("[data-online]")).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: "Add a friend" })).toBeVisible();
  },
}`,...v.parameters?.docs?.source},description:{story:`Toggle online and offline, change moods, and slide how long ago a friend was last seen. Past the 5 minute window the
friend loses the online dot, and keeps the mood they shared. A mood is shown for a day after it was written. That is
the rule the app relies on.`,...v.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => {
    return (
      <div className="flex w-80 flex-col gap-6 p-4">
        <FriendStrip friends={[]} nowMs={NOW} onAdd={fn()} />
        <FriendStrip
          nowMs={NOW}
          friends={[
            friend("a", "Sam", "non-binary", NOW - 3_600_000, "irritable", { hair: "curly" }),
            friend("b", "Ana", "female", NOW - 86_400_000, "happy", {
              hair: "buns",
              skin: "tone-6",
            }),
          ]}
        />
        <FriendStrip
          nowMs={NOW}
          onAdd={fn()}
          friends={[
            friend("c", "Dev", "male", NOW - 20_000, "energetic", { hair: "short" }),
            friend("d", "Mira", "female", NOW - 40_000, null, { hair: "buns", skin: "tone-6" }),
            friend("e", "Lee", "male", NOW - 60_000, "low", { hair: "locs", skin: "tone-9" }),
          ]}
        />
      </div>
    );
  },
}`,...b.parameters?.docs?.source},description:{story:`No friends yet, offline friends (the mood they shared stays for a day, then goes), and online friends in moods.`,...b.parameters?.docs?.description}}}})))()}S();export{v as PresenceBoard,b as Variants,x as __namedExportsOrder,_ as default};