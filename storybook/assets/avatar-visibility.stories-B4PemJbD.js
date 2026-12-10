import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./jsx-runtime-DclU3Yl9.js";import{i as n,o as r}from"./avatars-BqAyZYcC.js";import{a as i,r as a}from"./human-traits-CwxU93kk.js";import{n as o,r as s,t as c}from"./friend-presence-Dvp0tjox.js";import{n as l,t as u}from"./avatar-CeMmIXcb.js";var d,f,p,m,h,g;function _(){return(_=e((()=>{r(),o(),i(),l(),d=t(),f=18e11,p={title:`UI/Who sees which avatar`,parameters:{layout:`centered`}},m={class:`human`,traits:{...a(`female`),hair:`long`,hairColor:`dark-brown`,skin:`tone-6`,freckles:`light`}},h={args:{loggedMood:`low`,shareMood:!0,appearOffline:!1,minutesSinceHeartbeat:1,tracksCycle:!0},argTypes:{loggedMood:{control:`select`,options:[`none`,...n]},minutesSinceHeartbeat:{control:{type:`range`,min:0,max:30,step:1}}},render:({loggedMood:e,shareMood:t,appearOffline:n,minutesSinceHeartbeat:r,tracksCycle:i})=>{let a=e===`none`?null:e,o=c({nowMs:f-r*6e4,appearOffline:n,shareMood:t,loggedMoodToday:a}),l=s({displayName:`Asha`,avatar:m},o,f),p=[{who:`Asha herself`,why:`Her own screen: today's mood, else her resting face`,mood:a??(i?`calm`:`happy`)},{who:`A partner or guardian`,why:`Mood is not a sharing scope: always the calm face`,mood:null},{who:`A friend`,why:l.online?`Online: the dot, and today's logged mood if she shares it`:l.mood?`Not online: no dot, and the mood she shared stays`:`Not online: no dot, and no mood to show`,mood:l.mood}];return(0,d.jsx)(`ul`,{className:`flex w-[22rem] flex-col gap-3 p-4`,children:p.map(e=>(0,d.jsxs)(`li`,{className:`flex items-center gap-3 rounded-xl bg-primary p-3 ring-1 ring-primary ring-inset`,children:[(0,d.jsx)(u,{avatar:m,mood:e.mood,size:56,online:e.who===`A friend`&&l.online,label:e.who,speakMood:!1}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`p`,{className:`text-md font-semibold text-primary`,children:e.who}),(0,d.jsx)(`p`,{className:`text-sm text-tertiary`,children:e.why})]})]},e.who))})}},g=[`Board`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    loggedMood: "low",
    shareMood: true,
    appearOffline: false,
    minutesSinceHeartbeat: 1,
    tracksCycle: true,
  },
  argTypes: {
    loggedMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    minutesSinceHeartbeat: { control: { type: "range", min: 0, max: 30, step: 1 } },
  },
  render: ({ loggedMood, shareMood, appearOffline, minutesSinceHeartbeat, tracksCycle }) => {
    const logged = loggedMood === "none" ? null : loggedMood;
    const written = buildPresence({
      nowMs: NOW - minutesSinceHeartbeat * 60_000,
      appearOffline,
      shareMood,
      loggedMoodToday: logged,
    });
    const presence: Presence = written;
    const identity = { displayName: "Asha", avatar };
    const friend = viewFriend(identity, presence, NOW);
    const resting: MoodCategory = tracksCycle ? "calm" : "happy";
    const rows: { who: string; why: string; mood: MoodCategory | null }[] = [
      {
        who: "Asha herself",
        why: "Her own screen: today's mood, else her resting face",
        mood: logged ?? resting,
      },
      {
        who: "A partner or guardian",
        why: "Mood is not a sharing scope: always the calm face",
        mood: null,
      },
      {
        who: "A friend",
        why: friend.online
          ? "Online: the dot, and today's logged mood if she shares it"
          : friend.mood
            ? "Not online: no dot, and the mood she shared stays"
            : "Not online: no dot, and no mood to show",
        mood: friend.mood,
      },
    ];
    return (
      <ul className="flex w-[22rem] flex-col gap-3 p-4">
        {rows.map((row) => (
          <li
            key={row.who}
            className="flex items-center gap-3 rounded-xl bg-primary p-3 ring-1 ring-primary ring-inset"
          >
            <Avatar
              avatar={avatar}
              mood={row.mood}
              size={56}
              online={row.who === "A friend" && friend.online}
              label={row.who}
              speakMood={false}
            />
            <div>
              <p className="text-md font-semibold text-primary">{row.who}</p>
              <p className="text-sm text-tertiary">{row.why}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  },
}`,...h.parameters?.docs?.source},description:{story:`One person, four viewers. Change her mood, her two switches and how long ago her app was last open,
and see what each person is shown. Partners and guardians never see a mood. A friend sees the
mood she shared whether or not she is online, for a day, and the online dot only while she is. Her "Appear offline"
switch takes away the dot and not the mood.`,...h.parameters?.docs?.description}}}})))()}_();export{h as Board,g as __namedExportsOrder,p as default};