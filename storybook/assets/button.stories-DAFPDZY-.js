import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./jsx-runtime-DclU3Yl9.js";import{n,t as r}from"./button-xs_Qz9pn.js";var i,a,o,s,c;function l(){return(l=e((()=>{n(),i=t(),a={title:`Components/Button`,component:r,args:{children:`Log today`,size:`lg`},decorators:[e=>(0,i.jsx)(`div`,{className:`flex min-h-40 items-center justify-center p-6`,children:(0,i.jsx)(e,{})})]},o={},s={render:()=>(0,i.jsx)(`div`,{className:`flex flex-col gap-6`,children:[`primary`,`secondary`,`tertiary`,`link-color`,`link-gray`,`primary-destructive`].map(e=>(0,i.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,i.jsx)(`span`,{className:`w-40 text-sm text-tertiary`,children:e}),[`xs`,`sm`,`md`,`lg`,`xl`].map(t=>(0,i.jsx)(r,{color:e,size:t,children:t},t)),(0,i.jsx)(r,{color:e,size:`md`,isDisabled:!0,children:`disabled`})]},e))})},c=[`Default`,`Variants`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div className="flex flex-col gap-6">
      {(["primary", "secondary", "tertiary", "link-color", "link-gray", "primary-destructive"] as const).map(
        (color) => (
          <div key={color} className="flex flex-wrap items-center gap-3">
            <span className="w-40 text-sm text-tertiary">{color}</span>
            {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
              <Button key={size} color={color} size={size}>
                {size}
              </Button>
            ))}
            <Button color={color} size="md" isDisabled>
              disabled
            </Button>
          </div>
        ),
      )}
    </div>
  ),
}`,...s.parameters?.docs?.source},description:{story:`Every colour and size we can use, and the disabled state.`,...s.parameters?.docs?.description}}}})))()}l();export{o as Default,s as Variants,c as __namedExportsOrder,a as default};