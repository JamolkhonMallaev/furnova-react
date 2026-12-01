import React from "react";
import { Box, Container, Stack } from "@mui/material";
import Divider from "../../components/divider";

export default function Statistics() {
    return (
        <div className="static-frame">
            <Container>
                <Stack className="info">
                    <Stack className="static-box">
                        <Box className="static-num">6</Box>
                        <Box className="static-text">Flagship Galleries</Box>
                    </Stack>

                    <Divider height="64" width="1" bg="rgba(255,255,255,0.18)" />

                    <Stack className="static-box">
                        <Box className="static-num">14</Box>
                        <Box className="static-text">Years of Craft</Box>
                    </Stack>

                    <Divider height="64" width="1" bg="rgba(255,255,255,0.18)" />

                    <Stack className="static-box">
                        <Box className="static-num">120+</Box>
                        <Box className="static-text">Curated Pieces</Box>
                    </Stack>

                    <Divider height="64" width="1" bg="rgba(255,255,255,0.18)" />

                    <Stack className="static-box">
                        <Box className="static-num">4,500+</Box>
                        <Box className="static-text">Designed Homes</Box>
                    </Stack>
                </Stack>
            </Container>
        </div>
    );
}