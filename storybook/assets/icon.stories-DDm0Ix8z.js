import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{i,n as a,r as o,t as s}from"./icon-6PvSd4zV.js";var c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),a(),c=r(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u=Object.keys(o),d={title:`UI/Icon`,component:s,parameters:{layout:`centered`},argTypes:{name:{control:`select`,options:u}},args:{name:`people`}},f={args:{className:`size-12 text-brand-primary`},play:async({canvasElement:e})=>{await l(e.querySelector(`svg`)).toHaveAttribute(`aria-hidden`,`true`)}},p={render:()=>(0,c.jsx)(`ul`,{className:`grid max-w-xl grid-cols-5 gap-3 p-4 sm:grid-cols-7`,children:u.map(e=>(0,c.jsxs)(`li`,{className:`flex flex-col items-center gap-1 text-secondary`,children:[(0,c.jsx)(s,{name:e,className:`size-7`}),(0,c.jsx)(`span`,{className:`text-xs text-tertiary`,children:e})]},e))})},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { className: "size-12 text-brand-primary" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
}`,...f.parameters?.docs?.source},description:{story:"Pick any name. The size follows `className`, so try `size-8` or `size-12`. An icon never has its own name.",...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => (
    <ul className="grid max-w-xl grid-cols-5 gap-3 p-4 sm:grid-cols-7">
      {names.map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 text-secondary">
          <Icon name={name} className="size-7" />
          <span className="text-xs text-tertiary">{name}</span>
        </li>
      ))}
    </ul>
  ),
}`,...p.parameters?.docs?.source},description:{story:`Every icon we have. They are placeholders until the set is chosen, and swapping it means editing one file.`,...p.parameters?.docs?.description}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};