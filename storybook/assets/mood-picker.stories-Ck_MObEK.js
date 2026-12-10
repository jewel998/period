import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{i as a,o}from"./avatars-BqAyZYcC.js";import{a as s,r as c}from"./human-traits-CwxU93kk.js";import{n as l,t as u}from"./mood-picker-D0kBMNjf.js";function d(e){let[t,n]=(0,f.useState)(`happy`);return(0,p.jsx)(u,{...e,value:t,onChange:n})}var f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{n(),o(),s(),f=r(),l(),p=i(),t(),{expect:m,fn:h,userEvent:g,within:_}=__STORYBOOK_MODULE_TEST__,v={title:`UI/MoodPicker`,component:u,args:{avatar:{class:`human`,traits:c(`male`)},value:`calm`,onChange:h()},decorators:[e=>(0,p.jsx)(`div`,{className:`w-80 p-4`,children:(0,p.jsx)(e,{})})]},y={render:e=>(0,p.jsx)(d,{...e}),play:async({canvasElement:e})=>{let t=_(e);await m(t.getByRole(`radio`,{name:`Happy`})).toBeChecked(),await g.click(t.getByRole(`radio`,{name:`Low`})),await m(t.getByRole(`radio`,{name:`Low`})).toBeChecked(),await m(t.getByRole(`radio`,{name:`Happy`})).not.toBeChecked(),t.getByRole(`radio`,{name:`Low`}).focus(),await g.keyboard(`{ArrowLeft}`),await m(t.getByRole(`radio`,{name:`Energetic`})).toBeChecked()}},b={render:e=>(0,p.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,p.jsx)(u,{...e,value:null,label:`Nothing chosen`}),a.map(t=>(0,p.jsx)(u,{...e,value:t,label:`Chosen: ${t}`},t)),(0,p.jsx)(u,{...e,avatar:{class:`human`,traits:c(`female`)},value:`calm`,label:`A different face`})]})},x=[`Default`,`Variants`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: (args) => <Controlled {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Happy" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Low" }));
    await expect(canvas.getByRole("radio", { name: "Low" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Happy" })).not.toBeChecked();
    canvas.getByRole("radio", { name: "Low" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Energetic" })).toBeChecked();
  },
}`,...y.parameters?.docs?.source},description:{story:"Pick one mood a day, with a tap or the arrow keys. Set `value` to null to see nothing chosen.",...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: (args) => (
    <div className="flex flex-col gap-4">
      <MoodPicker {...args} value={null} label="Nothing chosen" />
      {MOOD_CATEGORIES.map((mood) => (
        <MoodPicker key={mood} {...args} value={mood} label={\`Chosen: \${mood}\`} />
      ))}
      <MoodPicker
        {...args}
        avatar={{ class: "human", traits: defaultHumanTraits("female") }}
        value="calm"
        label="A different face"
      />
    </div>
  ),
}`,...b.parameters?.docs?.source},description:{story:`Nothing chosen yet, and each of the five moods chosen, on two different faces.`,...b.parameters?.docs?.description}}}})))()}S();export{y as Default,b as Variants,x as __namedExportsOrder,v as default};