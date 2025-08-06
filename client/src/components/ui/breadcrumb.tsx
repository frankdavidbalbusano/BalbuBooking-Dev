import * as React from "react"
import { Slot } from "@radix-ui/react-slot "
import { ChevronRight, MoreHorizontal } from " 

import { cn } from "@/lib/utils"

const Breadcrumb = React.forwardRef<
 HTMLElement,
 React.ComponentPropsWithoutRef<" > & {
 separator?: React.ReactNode
 }
>(({ ...props }, ref) => <nav ref={ref} aria-label="  {...props} />)
Breadcrumb.displayName =" 

const BreadcrumbList = React.forwardRef<
 HTMLOListElement,
 React.ComponentPropsWithoutRef<" >
>(({ className, ...props }, ref) => (
 <ol
 ref={ref}
 className={cn(
"flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5 ",
 className
 )}
 {...props}
 />
))
BreadcrumbList.displayName =" 

const BreadcrumbItem = React.forwardRef<
 HTMLLIElement,
 React.ComponentPropsWithoutRef<" >
>(({ className, ...props }, ref) => (
 <li
 ref={ref}
 className={cn("inline-flex items-center gap-1.5 ", className)}
 {...props}
 />
))
BreadcrumbItem.displayName =" 

const BreadcrumbLink = React.forwardRef<
 HTMLAnchorElement,
 React.ComponentPropsWithoutRef<" > & {
 asChild?: boolean
 }
>(({ asChild, className, ...props }, ref) => {
 const Comp = asChild ? Slot :" 

 return (
 <Comp
 ref={ref}
 className={cn("transition-colors hover:text-foreground ", className)}
 {...props}
 />
 )
})
BreadcrumbLink.displayName =" 

const BreadcrumbPage = React.forwardRef<
 HTMLSpanElement,
 React.ComponentPropsWithoutRef<" >
>(({ className, ...props }, ref) => (
 <span
 ref={ref}
 role=" 
 aria-disabled=" 
 aria-current=" 
 className={cn("font-normal text-foreground ", className)}
 {...props}
 />
))
BreadcrumbPage.displayName =" 

const BreadcrumbSeparator = ({
 children,
 className,
 ...props
}: React.ComponentProps<" >) => (
 <li
 role=" 
 aria-hidden=" 
 className={cn("[&>svg]:w-3.5 [&>svg]:h-3.5 ", className)}
 {...props}
 >
 {children ?? <ChevronRight />}
 </li>
)
BreadcrumbSeparator.displayName =" 

const BreadcrumbEllipsis = ({
 className,
 ...props
}: React.ComponentProps<" >) => (
 <span
 role=" 
 aria-hidden=" 
 className={cn("flex h-9 w-9 items-center justify-center ", className)}
 {...props}
 >
 <MoreHorizontal className="h-4 w-4 " />
 <span className=" >More</span>
 </span>
)
BreadcrumbEllipsis.displayName =" 

export {
 Breadcrumb,
 BreadcrumbList,
 BreadcrumbItem,
 BreadcrumbLink,
 BreadcrumbPage,
 BreadcrumbSeparator,
 BreadcrumbEllipsis,
}
