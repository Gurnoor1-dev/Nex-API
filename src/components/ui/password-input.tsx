"use client";

import { useState } from "react";
import { IconButton, Input, type InputProps, HStack } from "@chakra-ui/react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput(props: InputProps) {
  const [visible, setVisible] = useState(false);
  return <HStack gap="2" w="full">
    <Input {...props} type={visible ? "text" : "password"} fontFamily="mono" flex="1" />
    <IconButton type="button" aria-label={visible ? "Hide secret" : "Show secret"} variant="outline" onClick={() => setVisible((value) => !value)}>
      {visible ? <EyeOff size={15}/> : <Eye size={15}/>}
    </IconButton>
  </HStack>;
}
