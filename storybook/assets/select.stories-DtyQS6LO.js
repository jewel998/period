import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./select-BgjnO9gD.js";function s(e){let[t,n]=(0,c.useState)(null);return(0,l.jsx)(o,{...e,value:t,onChange:n})}var c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),c=r(),a(),l=i(),t(),{expect:u,userEvent:d,within:f}=__STORYBOOK_MODULE_TEST__,p=[`January`,`February`,`March`,`April`,`May`,`June`].map(e=>({id:e.toLowerCase(),label:e})),m={title:`Components/Select`,component:o,args:{label:`Month`,placeholder:`Select`,options:p,value:null,onChange:()=>{}},decorators:[e=>(0,l.jsx)(`div`,{className:`mx-auto min-h-80 w-72 p-6`,children:(0,l.jsx)(e,{})})]},h={render:e=>(0,l.jsx)(s,{...e}),play:async({canvasElement:e})=>{let t=f(e),n=()=>t.getByRole(`button`,{name:/Month/});await d.click(n());let r=f(document.body).getByRole(`listbox`);await u(f(r).getAllByRole(`option`)).toHaveLength(6),await d.click(f(r).getByRole(`option`,{name:`April`})),await u(n()).toHaveTextContent(`April`),n().focus(),await d.keyboard(`{Enter}{ArrowDown}{Enter}`),await u(n()).not.toHaveTextContent(`April`)}},g={render:()=>(0,l.jsxs)(`div`,{className:`flex w-72 flex-col gap-4`,children:[(0,l.jsx)(o,{label:`Empty`,placeholder:`Select`,options:p,value:null,onChange:()=>{}}),(0,l.jsx)(o,{label:`Chosen`,placeholder:`Select`,options:p,value:`march`,onChange:()=>{}}),(0,l.jsx)(o,{label:`Disabled`,placeholder:`Select`,options:p,value:null,onChange:()=>{},isDisabled:!0}),(0,l.jsx)(o,{label:`Many rows`,placeholder:`Select a year`,options:Array.from({length:80},(e,t)=>({id:String(2026-t),label:String(2026-t)})),value:null,onChange:()=>{}})]})},_=[`Default`,`Variants`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
    render: (args) => <Controlled {...args} />,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const field = () => canvas.getByRole("button", { name: /Month/ });
        await userEvent.click(field());
        const list = within(document.body).getByRole("listbox");
        await expect(within(list).getAllByRole("option")).toHaveLength(6);
        await userEvent.click(within(list).getByRole("option", { name: "April" }));
        await expect(field()).toHaveTextContent("April");
        field().focus();
        await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
        await expect(field()).not.toHaveTextContent("April");
    },
}`,...h.parameters?.docs?.source},description:{story:"Open the list and pick a row with the pointer or the keyboard. Set `value` or `isDisabled` in the controls.",...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
    render: () => (
        <div className="flex w-72 flex-col gap-4">
            <Select label="Empty" placeholder="Select" options={OPTIONS} value={null} onChange={() => {}} />
            <Select label="Chosen" placeholder="Select" options={OPTIONS} value="march" onChange={() => {}} />
            <Select label="Disabled" placeholder="Select" options={OPTIONS} value={null} onChange={() => {}} isDisabled />
            <Select
                label="Many rows"
                placeholder="Select a year"
                options={Array.from({ length: 80 }, (_, i) => ({ id: String(2026 - i), label: String(2026 - i) }))}
                value={null}
                onChange={() => {}}
            />
        </div>
    ),
}`,...g.parameters?.docs?.source},description:{story:`Empty, chosen, disabled and a long list that scrolls.`,...g.parameters?.docs?.description}}}})))()}v();export{h as Default,g as Variants,_ as __namedExportsOrder,m as default};