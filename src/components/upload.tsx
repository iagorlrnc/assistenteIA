"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileType, CheckCircle, XCircle } from "lucide-react";
import { parseFile } from "@/lib/parser";

interface UploadProps {
  onDataParsed: (data: any[], fileName: string) => void;
}

export default function Upload({ onDataParsed }: UploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = async (file: File) => {
    setError(null);
    if (!file.name.match(/\.(csv|xlsx|xls)$/i)) {
      setError("Formato não suportado. Use .csv ou .xlsx");
      return;
    }
    
    setIsLoading(true);
    setFileName(file.name);
    
    try {
      const data = await parseFile(file);
      if (data && data.length > 0) {
        onDataParsed(data, file.name);
      } else {
        setError("O arquivo parece estar vazio.");
        setFileName(null);
      }
    } catch (err) {
      setError("Erro ao processar o arquivo.");
      setFileName(null);
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
          isDragOver
            ? "border-primary bg-primary/10"
            : "border-border bg-card hover:bg-card/80"
        }`}
      >
        <input
          type="file"
          accept=".csv, .xlsx, .xls"
          ref={fileInputRef}
          className="hidden"
          onChange={onFileChange}
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center animate-pulse">
            <UploadCloud className="w-12 h-12 text-primary mb-4" />
            <p className="text-secondary-foreground font-medium">Processando...</p>
          </div>
        ) : fileName && !error ? (
          <div className="flex flex-col items-center text-green-500">
            <CheckCircle className="w-12 h-12 mb-4" />
            <p className="font-medium text-foreground">{fileName}</p>
            <p className="text-sm text-muted-foreground mt-2">Clique ou arraste outro arquivo para substituir</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-muted-foreground">
            {error ? (
              <XCircle className="w-12 h-12 text-red-500 mb-4" />
            ) : (
              <FileType className="w-12 h-12 mb-4 opacity-50" />
            )}
            <p className="text-lg font-medium text-foreground mb-1">
              Faça upload de uma planilha
            </p>
            <p className="text-sm text-center max-w-[250px]">
              {error ? (
                <span className="text-red-500">{error}</span>
              ) : (
                "Arraste um arquivo CSV ou XLSX, ou clique para selecionar"
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
