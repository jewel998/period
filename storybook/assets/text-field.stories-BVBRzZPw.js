import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./text-field-BdI3He0L.js";function s(e){let[t,n]=(0,c.useState)(e.value);return(0,l.jsx)(o,{...e,value:t,onChange:n})}var c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),c=r(),a(),l=i(),t(),{expect:u,userEvent:d,within:f}=__STORYBOOK_MODULE_TEST__,p={title:`Components/TextField`,component:o,args:{label:`Your name`,value:``,onChange:()=>{},maxLength:40},decorators:[e=>(0,l.jsx)(`div`,{className:`mx-auto w-72 p-6`,children:(0,l.jsx)(e,{})})]},m={args:{hint:`Up to 40 characters.`},render:e=>(0,l.jsx)(s,{...e}),play:async({canvasElement:e})=>{let t=f(e).getByRole(`textbox`,{name:`Your name`});await d.type(t,`Asha`),await u(t).toHaveValue(`Asha`),await u(t).toHaveAccessibleDescription(`Up to 40 characters.`)}},h={render:()=>(0,l.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,l.jsx)(o,{label:`Empty`,value:``,onChange:()=>{}}),(0,l.jsx)(o,{label:`With a hint`,hint:`Shown to friends.`,value:`Asha`,onChange:()=>{}}),(0,l.jsx)(o,{label:`With an error`,error:`Enter a name`,value:``,onChange:()=>{}}),(0,l.jsx)(o,{label:`Disabled`,value:`Asha`,onChange:()=>{},isDisabled:!0}),(0,l.jsx)(o,{label:`An address`,type:`email`,value:``,onChange:()=>{}})]}),play:async({canvasElement:e})=>{let t=f(e).getByRole(`textbox`,{name:`An address`});await u(t).toHaveAttribute(`type`,`email`),await u(t).toHaveAttribute(`inputmode`,`email`),await u(t).toHaveAttribute(`autocapitalize`,`none`),await u(t).toHaveAttribute(`spellcheck`,`false`)}},g=[`Default`,`Variants`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
    args: { hint: "Up to 40 characters." },
    render: (args) => <Controlled {...args} />,
    play: async ({ canvasElement }) => {
        const field = within(canvasElement).getByRole("textbox", { name: "Your name" });
        await userEvent.type(field, "Asha");
        await expect(field).toHaveValue("Asha");
        await expect(field).toHaveAccessibleDescription("Up to 40 characters.");
    },
}`,...m.parameters?.docs?.source},description:{story:`Type in it. A hint sits under the field, and an error replaces the ring with a red one and is read out.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
    render: () => (
        <div className="flex flex-col gap-4">
            <TextField label="Empty" value="" onChange={() => {}} />
            <TextField label="With a hint" hint="Shown to friends." value="Asha" onChange={() => {}} />
            <TextField label="With an error" error="Enter a name" value="" onChange={() => {}} />
            <TextField label="Disabled" value="Asha" onChange={() => {}} isDisabled />
            <TextField label="An address" type="email" value="" onChange={() => {}} />
        </div>
    ),
    play: async ({ canvasElement }) => {
        // An address field has the email keyboard, and the browser neither capitalises nor corrects what is typed.
        const field = within(canvasElement).getByRole("textbox", { name: "An address" });
        await expect(field).toHaveAttribute("type", "email");
        await expect(field).toHaveAttribute("inputmode", "email");
        await expect(field).toHaveAttribute("autocapitalize", "none");
        await expect(field).toHaveAttribute("spellcheck", "false");
    },
}`,...h.parameters?.docs?.source},description:{story:`Empty, with a hint, invalid with an error, and disabled.`,...h.parameters?.docs?.description}}}})))()}_();export{m as Default,h as Variants,g as __namedExportsOrder,p as default};