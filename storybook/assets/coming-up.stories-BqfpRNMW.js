import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./coming-up-BNPUA9D_.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),i(),o=r(),t(),{expect:s,within:c}=__STORYBOOK_MODULE_TEST__,l=[0,1,2,3,4,5].map(e=>{let t=14+e*28,n=e=>new Date(Date.UTC(2026,11,1+t+e)).toISOString().slice(0,10);return{cycle:e+1,median:n(0),likely:{from:n(-2-e),to:n(2+e)},possible:{from:n(-5-3*e),to:n(5+3*e)}}}),u={title:`Calendar/ComingUp`,component:a,args:{starts:l},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},d={play:async({canvasElement:e})=>{let t=c(e);await s(t.getByRole(`heading`,{name:`Coming up`})).toBeVisible(),await s(t.getAllByText(/^Period around /)).toHaveLength(6),await s(t.getAllByText(/Half the time: .* Nine in ten: /)).toHaveLength(6),await s(t.getByText(/wider guesses/)).toBeVisible()}},f=[`Default`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Coming up" })).toBeVisible();
    await expect(canvas.getAllByText(/^Period around /)).toHaveLength(6);
    await expect(canvas.getAllByText(/Half the time: .* Nine in ten: /)).toHaveLength(6);
    await expect(canvas.getByText(/wider guesses/)).toBeVisible();
  },
}`,...d.parameters?.docs?.source},description:{story:`One row for each period the forecast reaches, about six months, each with the date to plan round and two ranges that
widen further out. With no periods, nothing is drawn.`,...d.parameters?.docs?.description}}}})))()}p();export{d as Default,f as __namedExportsOrder,u as default};