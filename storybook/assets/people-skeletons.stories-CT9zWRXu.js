import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./people-skeletons-UZZ2kp0O.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),i(),o=r(),t(),{expect:s,within:c}=__STORYBOOK_MODULE_TEST__,l={title:`People/PeopleSkeleton`,component:a,args:{part:`shares`},argTypes:{part:{control:`select`,options:[`shares`,`friends`,`shared-with-me`]}},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},u={play:async({canvasElement:e})=>{await s(c(e).getByText(`Loading`)).toBeInTheDocument(),await s(e.querySelector(`[aria-busy=true]`)).not.toBeNull()}},d={render:()=>(0,o.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,o.jsx)(a,{part:`friends`}),(0,o.jsx)(a,{part:`shared-with-me`})]}),play:async({canvasElement:e})=>{await s(c(e).getAllByText(`Loading`)).toHaveLength(2)}},f=[`Default`,`Variants`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Loading")).toBeInTheDocument();
    await expect(canvasElement.querySelector("[aria-busy=true]")).not.toBeNull();
  },
}`,...u.parameters?.docs?.source},description:{story:`A shimmering stand-in the size of a card, marked busy, with "Loading" for a screen reader.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div className="flex flex-col gap-4">
      <PeopleSkeleton part="friends" />
      <PeopleSkeleton part="shared-with-me" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("Loading")).toHaveLength(2);
  },
}`,...d.parameters?.docs?.source},description:{story:`The same for the friends card and for someone else's card.`,...d.parameters?.docs?.description}}}})))()}p();export{u as Default,d as Variants,f as __namedExportsOrder,l as default};