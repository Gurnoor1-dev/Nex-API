"use client";

import { Button, Clipboard, HStack, Input } from "@chakra-ui/react";
import { Copy, Check } from "lucide-react";

export function CopyValue({ value, label = "Copy" }: { value: string; label?: string }) {
  return <Clipboard.Root value={value} timeout={1800}>
    <HStack gap="2" align="center">
      <Input value={value} readOnly fontFamily="mono" fontSize="xs" />
      <Clipboard.Trigger asChild>
        <Button size="sm" variant="outline" flexShrink="0"><Clipboard.Indicator><Copy size={13}/></Clipboard.Indicator>{label}</Button>
      </Clipboard.Trigger>
    </HStack>
  </Clipboard.Root>;
}
