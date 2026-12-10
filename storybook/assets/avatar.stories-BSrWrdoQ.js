import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{a as i,i as a,o,r as s,t as c}from"./avatars-BqAyZYcC.js";import{a as l,r as u,s as d}from"./human-traits-CwxU93kk.js";import{n as f,t as p}from"./avatar-CeMmIXcb.js";function m(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function h(){return(h=e((()=>{})))()}var g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),o(),l(),h(),f(),g=r(),t(),{expect:_,within:v}=__STORYBOOK_MODULE_TEST__,y={title:`UI/Avatar`,component:p,parameters:{layout:`centered`}},b={args:{kind:`human`,...u(`female`),character:`fox`,mood:`happy`,size:160,online:!1},argTypes:{kind:{control:`inline-radio`,options:[`human`,...i],description:`Built face, or a preset`},mood:{control:`select`,options:[`none`,...a]},size:{control:{type:`range`,min:24,max:240,step:8}},character:{control:`select`,options:c.animal,description:`Presets only`},hair:{control:`select`,options:s.hair,if:{arg:`kind`,eq:`human`}},hairColor:{control:`select`,options:s.hairColor,if:{arg:`kind`,eq:`human`}},skin:{control:`select`,options:s.skin,if:{arg:`kind`,eq:`human`}},gender:{control:`inline-radio`,options:s.gender,if:{arg:`kind`,eq:`human`}},freckles:{control:`inline-radio`,options:s.freckles,if:{arg:`kind`,eq:`human`}},eyes:{control:`select`,options:s.eyes,if:{arg:`kind`,eq:`human`}},eyeColor:{control:`select`,options:s.eyeColor,if:{arg:`kind`,eq:`human`}},brows:{control:`inline-radio`,options:s.brows,if:{arg:`kind`,eq:`human`}},facialHair:{control:`select`,options:s.facialHair,if:{arg:`kind`,eq:`human`}}},render:({kind:e,character:t,mood:n,size:r,online:i,...a})=>(0,g.jsx)(p,{avatar:e===`human`?{class:`human`,traits:a}:{class:e,character:t},mood:n===`none`?null:n,size:r,online:i,label:`Preview`}),play:async({canvasElement:e})=>{await _(v(e).getByRole(`img`,{name:`Preview, Happy`})).toBeVisible()}},x=(e={})=>({class:`human`,traits:{...u(`female`),...e}}),S={render:()=>{let e=m(2026),t=`mb-2 text-sm font-semibold text-secondary`;return(0,g.jsxs)(`div`,{className:`flex max-w-3xl flex-col gap-6 p-4`,children:[(0,g.jsxs)(`section`,{"aria-label":`Moods`,children:[(0,g.jsx)(`h3`,{className:t,children:`Moods`}),(0,g.jsx)(`ul`,{className:`flex gap-3`,children:a.map(e=>(0,g.jsxs)(`li`,{className:`flex flex-col items-center gap-1`,children:[(0,g.jsx)(p,{avatar:x({hair:`curly`,hairColor:`auburn`,skin:`tone-4`}),mood:e,size:72}),(0,g.jsx)(`span`,{className:`text-xs text-tertiary`,children:e})]},e))})]}),(0,g.jsxs)(`section`,{"aria-label":`Sizes and online dot`,children:[(0,g.jsx)(`h3`,{className:t,children:`Sizes, and the online dot`}),(0,g.jsxs)(`div`,{className:`flex items-end gap-4`,children:[[24,32,44,64,96,128].map(e=>(0,g.jsx)(p,{avatar:x({hair:`buns`,skin:`tone-7`}),mood:`calm`,size:e},e)),(0,g.jsx)(p,{avatar:x({hair:`short`,gender:`male`}),mood:`energetic`,size:96,online:!0})]})]}),(0,g.jsxs)(`section`,{"aria-label":`Presets`,children:[(0,g.jsx)(`h3`,{className:t,children:`Presets`}),i.map(e=>(0,g.jsx)(`ul`,{className:`mb-2 flex gap-3`,children:c[e].map(t=>(0,g.jsx)(`li`,{children:(0,g.jsx)(p,{avatar:{class:e,character:t},mood:`happy`,size:56})},t))},e))]}),(0,g.jsxs)(`section`,{"aria-label":`Random faces`,children:[(0,g.jsx)(`h3`,{className:t,children:`24 random built faces`}),(0,g.jsx)(`ul`,{className:`grid grid-cols-6 gap-3 sm:grid-cols-8`,children:Array.from({length:24},(t,n)=>(0,g.jsx)(`li`,{children:(0,g.jsx)(p,{avatar:{class:`human`,traits:d(e)},mood:a[n%a.length],size:72})},n))})]})]})}},C=[`Playground`,`Variants`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    kind: "human",
    ...defaultHumanTraits("female"),
    character: "fox",
    mood: "happy",
    size: 160,
    online: false,
  },
  argTypes: {
    kind: {
      control: "inline-radio",
      options: ["human", ...PRESET_CLASSES],
      description: "Built face, or a preset",
    },
    mood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    size: { control: { type: "range", min: 24, max: 240, step: 8 } },
    character: {
      control: "select",
      options: AVATAR_CHARACTERS.animal,
      description: "Presets only",
    },
    hair: { control: "select", options: HUMAN_TRAITS.hair, if: { arg: "kind", eq: "human" } },
    hairColor: {
      control: "select",
      options: HUMAN_TRAITS.hairColor,
      if: { arg: "kind", eq: "human" },
    },
    skin: { control: "select", options: HUMAN_TRAITS.skin, if: { arg: "kind", eq: "human" } },
    gender: {
      control: "inline-radio",
      options: HUMAN_TRAITS.gender,
      if: { arg: "kind", eq: "human" },
    },
    freckles: {
      control: "inline-radio",
      options: HUMAN_TRAITS.freckles,
      if: { arg: "kind", eq: "human" },
    },
    eyes: { control: "select", options: HUMAN_TRAITS.eyes, if: { arg: "kind", eq: "human" } },
    eyeColor: {
      control: "select",
      options: HUMAN_TRAITS.eyeColor,
      if: { arg: "kind", eq: "human" },
    },
    brows: {
      control: "inline-radio",
      options: HUMAN_TRAITS.brows,
      if: { arg: "kind", eq: "human" },
    },
    facialHair: {
      control: "select",
      options: HUMAN_TRAITS.facialHair,
      if: { arg: "kind", eq: "human" },
    },
  },
  render: ({ kind, character, mood, size, online, ...traits }) => {
    const avatar: AvatarData =
      kind === "human" ? { class: "human", traits } : ({ class: kind, character } as AvatarData);
    return (
      <Avatar
        avatar={avatar}
        mood={mood === "none" ? null : mood}
        size={size}
        online={online}
        label="Preview"
      />
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Preview, Happy" })).toBeVisible();
  },
}`,...b.parameters?.docs?.source},description:{story:`Every control works. Pick the kind of avatar, then change any trait or the mood and watch the face
change. "Online" adds the dot a friend would see. Open the Accessibility panel: the drawing is named
and the mood is spoken.`,...b.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => {
    const random = createRandom(2026);
    const heading = "mb-2 text-sm font-semibold text-secondary";
    return (
      <div className="flex max-w-3xl flex-col gap-6 p-4">
        <section aria-label="Moods">
          <h3 className={heading}>Moods</h3>
          <ul className="flex gap-3">
            {MOOD_CATEGORIES.map((mood) => (
              <li key={mood} className="flex flex-col items-center gap-1">
                <Avatar
                  avatar={built({ hair: "curly", hairColor: "auburn", skin: "tone-4" })}
                  mood={mood}
                  size={72}
                />
                <span className="text-xs text-tertiary">{mood}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Sizes and online dot">
          <h3 className={heading}>Sizes, and the online dot</h3>
          <div className="flex items-end gap-4">
            {[24, 32, 44, 64, 96, 128].map((size) => (
              <Avatar
                key={size}
                avatar={built({ hair: "buns", skin: "tone-7" })}
                mood="calm"
                size={size}
              />
            ))}
            <Avatar
              avatar={built({ hair: "short", gender: "male" })}
              mood="energetic"
              size={96}
              online
            />
          </div>
        </section>
        <section aria-label="Presets">
          <h3 className={heading}>Presets</h3>
          {PRESET_CLASSES.map((cls) => (
            <ul key={cls} className="mb-2 flex gap-3">
              {AVATAR_CHARACTERS[cls].map((character) => (
                <li key={character}>
                  <Avatar avatar={{ class: cls, character } as AvatarData} mood="happy" size={56} />
                </li>
              ))}
            </ul>
          ))}
        </section>
        <section aria-label="Random faces">
          <h3 className={heading}>24 random built faces</h3>
          <ul className="grid grid-cols-6 gap-3 sm:grid-cols-8">
            {Array.from({ length: 24 }, (_, i) => (
              <li key={i}>
                <Avatar
                  avatar={{ class: "human", traits: randomHumanTraits(random) }}
                  mood={MOOD_CATEGORIES[i % MOOD_CATEGORIES.length] as MoodCategory}
                  size={72}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  },
}`,...S.parameters?.docs?.source},description:{story:`All five moods, several sizes, the online dot, the preset characters and 24 random built faces.`,...S.parameters?.docs?.description}}}})))()}w();export{b as Playground,S as Variants,C as __namedExportsOrder,y as default};